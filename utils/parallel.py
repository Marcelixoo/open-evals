import functools
import multiprocessing
import os
import sys
import traceback

from tqdm import tqdm

import utils.io


class Pool:
    """Multiprocessing pool with pass through values and file caching

    Instantiate the pool with a number of processes.
    Add functions with arguments and pass through values to the pool.
    Collect the results by iterating over the pool object.

    TIP: Python multiprocessing uses serialization to pass information between
    subprocesses. This and other internals result in these typical requirements
    for multiprocessing to be useful:
        high cpu resource requirement per task
        low data footprint passed to each task
        reasonable long iteration


    Methods:
    :method apply_async: Add function to pool and run process immediately

    :method async_cached: Add function to pool and run process immediately if cached
    file does not exist.

    :method apply_cached: Add function to pool, either using the already cached
    result to return a result or apply function, cache and reload the result.

    :method append: Append pass through values and results to the pass through
    values and results in the pool.

    :method clear:
    :method close:
    :method delete_cache:
    :method get_cache:
    :method wait_until_finished: wait until all subprocesses have got their results.


    Usage:
    number_of_workers = 6
    pool = util.Pool(num_processes=number_of_workers)

    # prepare for processing
    for processing_item in processing_list:
        list_of_info_for_item = [info1, info2]
        pool.apply_async(list_of_info_for_item, some_function,
                         *args_for_some_function, **kwargs_for_some_function)

    # start processing
    for info1, info2, ret_some_function in pool:
        (do something ...)


    The first argument of `apply_async` (`pass_through_values`) should
    be a list of len >= 0. In the processing loop,
    the pool object will append the return value of `some_function` to this list,
    so the number of values to unpack is len(list_of_info_for_item) + 1.

    Extra: alternatively, pool.async_cached can be used instead of pool.apply_async.
    It accepts a cache file path for the return value and will only process that item
    if this cache file doesn't exist yet.


    Concrete example:

    pool = util.Pool(12)
    for dataset_name in dataset_list:
        pool.apply_async([dataset_name], process_dataset_func, dataset_name, verbose=True)

    for dataset_name, _ in pool:
        print('Finished processing: {}'.format(dataset_name))

    """

    def __init__(self, num_processes, *args, **kwargs):
        """Instantiate the pool by defining the number of processes

        :param num_processes: If bigger than zero, that is the number of processes.
        If zero, no multiprocessing is used. (Zero can be useful for debugging.)
        :param args: Arguments for multiprocessing.Pool
        :param kwargs: Keyword arguments for multiprocessing.Pool
        """
        if num_processes > 0:
            self.pool = multiprocessing.Pool(num_processes, *args, **kwargs)
        else:
            self.pool = None
        self.data = []
        self.cachefns = []

    def async_cached(self, pass_through_values, cachefn, f, *args, **kwargs):
        """Add function and either run process or load without multiprocessing

        Add function to pool, either using the already cached
        result to return a result or apply function and cache and reload the result.
        """
        self.cachefns.append(cachefn)
        if utils.io.check_if_path_exists(cachefn):
            self._append(pass_through_values, LazyLoader(cachefn))
        else:
            if self.pool:
                self._append(
                    pass_through_values,
                    self.pool.apply_async(
                        functools.partial(stringify_exceptions, apply_and_cache),
                        (cachefn, f, args, kwargs),
                    ),
                )
            else:
                self.apply_cached(pass_through_values, cachefn, f, *args, **kwargs)

    def apply_cached(self, pass_through_values, cachefn, f, *args, **kwargs):
        """Add function, use cached result or apply function (no multiprocessing)

        Add function to pool, either using the already cached
        result to return a result or apply function (without multiprocessing) and return
        and cache the result.
        """
        self.cachefns.append(cachefn)
        if not utils.io.check_if_path_exists(cachefn):
            apply_and_cache(cachefn, f, args, kwargs)
        self._append(pass_through_values, LazyLoader(cachefn))

    def apply_async(self, pass_through_values, f, *args, **kwargs):
        """Add function to pool and run process immediately

        The result still has to be retrieved
        """
        if self.pool:
            self._append(
                pass_through_values,
                self.pool.apply_async(
                    functools.partial(stringify_exceptions, f), args, kwargs
                ),
            )
        else:
            self._append(pass_through_values, ResultWrapper(f(*args, **kwargs)))

    def _append(self, pass_through_values, res):
        self.data.append((pass_through_values, res))

    def append(self, pass_through_values, res):
        """Append pass through values and results to pool"""
        self._append(pass_through_values, ResultWrapper(res))

    def __len__(self):
        return len(self.data)

    def __getitem__(self, index):
        pass_through_values, res = self.data[index]
        r = res.get()
        if isinstance(r, LazyLoader):
            r = r.get()
        ret = list(pass_through_values) + [r]
        return ret

    def get_cache(self):
        for pass_through_values, res in self.data:
            if not isinstance(res, LazyLoader):
                res = res.get()
            yield list(pass_through_values) + [res]

    def wait_until_finished(self, progressbar=True, progressbar_title=None):
        """Wait until all subprocesses got results"""
        if self.pool:
            self.pool.close()
            if progressbar:
                for _pass_through_values, res in tqdm(
                    self.data, desc=progressbar_title
                ):
                    res.get()
            self.pool.join()

    def close(self):
        if self.pool:
            self.pool.close()

    def clear(self):
        self.data = []

    def delete_cache(self):
        try:
            for cachefn in self.cachefns:
                if "gs://" in cachefn:
                    cachefn = cachefn.replace("gs://", "/gcs/")
                os.remove(cachefn)
        except BaseException:
            pass


class LazyLoader:
    def __init__(self, fn):
        self.fn = fn

    def get(self):
        return utils.io.load_pickle(self.fn)


class ResultWrapper:
    def __init__(self, res):
        self.res = res

    def get(self):
        return self.res


def apply_and_cache(cachefn, f, args, kwargs):
    if "gs://" in cachefn:
        cachefn = cachefn.replace("gs://", "/gcs/")
    res = f(*args, **kwargs)
    p = os.path.dirname(cachefn)
    if not os.path.exists(p):
        print('Warning: directory for cache file "%s" does not exist. Creating it.' % cachefn, file=sys.stderr)
        utils.io.mkdirs(p)
    tmp_cachefn = cachefn + '.tmp'
    utils.io.save_pickle(tmp_cachefn, res)
    os.rename(tmp_cachefn, cachefn)
    return LazyLoader(cachefn)


def stringify_exceptions(func, *args, **kwargs):
    try:
        return func(*args, **kwargs)
    except BaseException:
        raise Exception("".join(traceback.format_exception(*sys.exc_info())))


def get_cpu_count():
    return multiprocessing.cpu_count()
