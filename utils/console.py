import io
import sys
import subprocess
from typing import Union, Optional


class Runner:
    """Spawns a subprocess and provides various means of IO."""

    def __init__(self, cmd: Union[str, list], verbose=False):
        self.cmd = cmd.split() if isinstance(cmd, str) else cmd
        self.joined_cmd = " ".join(self.cmd)
        self.verbose = verbose
        self._p = None
        self.return_code = None
        self.stdin, self.stdout, self.stderr = None, None, None

    def run(self, encoding: Optional[str] = "utf-8", ignore_errors=False, **popen_args):
        """
        Runs the process and waits for it to terminate.
           :param encoding: decodes output bytes using this encoding, None returns raw bytes
           :param ignore_errors: if True, does not raise an exception if the process returns a non-zero exit code
           :return: process return_code, stdout, stderr
        """
        self._log()
        popen_args.setdefault("stdin", subprocess.DEVNULL)
        popen_args.setdefault("stdout", subprocess.PIPE)
        popen_args.setdefault("stderr", subprocess.PIPE)
        self._p = subprocess.Popen(self.cmd, **popen_args)
        self.stdout, self.stderr = self._p.communicate()
        self._decode_outputs(encoding)
        self.return_code = self._p.returncode
        if not ignore_errors:
            self.check_errors()
        return self.return_code, self.stdout, self.stderr

    def _decode_outputs(self, encoding="utf-8"):
        """
        Decodes stdout and stderr if desired as specified with the given encoding, i.e. bytes to str.
           Ignores if an output is None, e.g. if communicate() was called with stdout=sys.stdout
        """
        if encoding is not None:
            self.stdout = None if self.stdout is None else self.stdout.decode(encoding)
        # assume stderr is always text
        self.stderr = (
            None if self.stderr is None else self.stderr.decode(encoding or "utf-8")
        )

    def stream(self, **popen_args):
        """
        Starts the process and connects stdin, stdout, and stderr.
           :return: stdin, stdout, stderr as streams (file objects)
        """
        popen_args.setdefault("stdin", subprocess.PIPE)
        popen_args.setdefault("stdout", subprocess.PIPE)
        popen_args.setdefault("stderr", subprocess.PIPE)
        self.run_in_background(**popen_args)
        self.stdin, self.stdout, self.stderr = (
            self._p.stdin,
            self._p.stdout,
            self._p.stderr,
        )
        return self.stdin, self.stdout, self.stderr

    def run_in_background(self, **popen_args):
        """Starts the process in the background."""
        self._log()
        popen_args.setdefault("stdin", subprocess.DEVNULL)
        popen_args.setdefault("stdout", subprocess.DEVNULL)
        popen_args.setdefault("stderr", subprocess.DEVNULL)
        self._p = subprocess.Popen(self.cmd, **popen_args)

    def close(self, ignore_errors=False):
        """
        Terminates a process launched with `stream`.
        """
        if self.stdin:
            self.stdin.close()
        self.return_code = self._p.wait()
        if not ignore_errors:
            self.check_errors()
        return self.return_code

    def check_errors(self):
        """:raises: RuntimeError if the process already terminated and had non-zero exit code"""
        self.return_code = self._p.returncode
        if self.return_code == 0 or self.return_code is None:
            return
        raise RuntimeError(
            f'Command "{self.joined_cmd}" failed with stderr: "{self._get_stderr_repr()}", '
            f'stdout: "{self.stdout}", return value {self._p.returncode}'
        )

    def _get_stderr_repr(self):
        if isinstance(self.stderr, io.IOBase) and self.stderr.readable():
            return self.stderr.read().decode("utf-8")
        return self.stderr

    def _log(self):
        if self.verbose:
            print(f'Running command: {" ".join(self.cmd)}')


def run(cmd, verbose=False, run_in_background=False, ignore_errors=False, **popen_args):
    runner = Runner(cmd, verbose)
    if run_in_background:
        runner.run_in_background(**popen_args)
    else:
        return runner.run("utf-8", ignore_errors, **popen_args)


def run_visible(cmd, verbose=False, **popen_args):
    runner = Runner(cmd, verbose)
    return runner.run(
        encoding=None,
        stdout=sys.stdout,
        stderr=sys.stdout,
        stdin=sys.stdin,
        **popen_args,
    )
