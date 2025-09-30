import datetime
import functools
import time
from contextlib import ContextDecorator


class Timer(ContextDecorator):
    def __init__(self, res=None, name="timing", print_=False, start=False):
        self.res = {} if res is None else res
        self.name = name
        self.print_ = print_
        self.start_time = datetime.datetime.today() if start else None

    def start(self):
        self.start_time = datetime.datetime.today()

    def stop(self):
        assert (
            self.start_time is not None
        ), "Timer must be started before it is stopped."
        end_time = datetime.datetime.today()
        elapsed = end_time - self.start_time
        self.res[self.name] = dict(
            start=str(self.start_time), end=str(end_time), duration=str(elapsed)
        )
        if self.print_:
            print("Timing: {}".format(elapsed))
        return self.res[self.name]

    def __enter__(self):
        self.start()
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        self.stop()


def tic_toc_generator():
    # Generator that returns time differences
    tf = time.time()  # final time
    while True:
        ti = tf
        tf = time.time()
        yield tf - ti  # returns the time difference


tic_toc = tic_toc_generator()  # create an instance of the TicTocGen generator


def toc(verbose=True):
    """Prints the time difference yielded by generator instance tic_toc"""
    temp_time_interval = next(tic_toc)
    if verbose:
        print("Elapsed time: %f seconds.\n" % temp_time_interval)
    return temp_time_interval


def tic():
    """Records a time in tic_toc, marks the beginning of a time interval"""
    return toc(False)


def timeit_print(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start_time = datetime.datetime.today()
        ret = func(*args, **kwargs)
        end_time = datetime.datetime.today()
        elapsed = end_time - start_time
        summary = dict(start=str(start_time), end=str(end_time), duration=str(elapsed))
        print("Executed: {}".format(func.__name__))
        print(summary)
        return ret

    return wrapper


def timeit_return_dict(func, fieldname="timing"):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start_time = datetime.datetime.today()
        ret_dict = func(*args, **kwargs)
        end_time = datetime.datetime.today()
        elapsed = end_time - start_time
        ret_dict[fieldname] = dict(
            start=str(start_time), end=str(end_time), duration=str(elapsed)
        )
        return ret_dict

    return wrapper


def get_date(german=False):
    date = datetime.date.today()
    if german:
        return date.strftime("%d.%m.%Y")
    else:
        return date.strftime("%Y%m%d")


def get_time(with_seconds=False):
    now = datetime.datetime.now()
    format_string = "%H%M%S" if with_seconds else "%H%M"
    return now.strftime(format_string)


def get_datetime(separator: str = "-") -> str:
    return datetime.datetime.now().strftime(f"%Y%m%d{separator}%H%M%S")


def get_rfc_date():
    """
    Get date in the right format for serving features
    ex.'2023-05-10T14:34:46.534Z', 2012-07-30T10:43:17.123Z
    """
    date = datetime.datetime.now()
    return date.isoformat("T")[:-3] + "Z"
