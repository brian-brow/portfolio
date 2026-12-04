#!/usr/bin/env python3
"""Records a program's terminal output as an asciicast v2 file, for the portfolio page to replay.

    guest/record.py COLS ROWS OUT.cast -- program [args...]

The program runs in a real pseudo-terminal of the given size, so it sees a TTY and draws exactly
as it would for a person. Every chunk of output is saved with its time. Output is echoed and
keystrokes are forwarded, so an interactive program (snake) can be played while it records.
"""
import codecs, fcntl, json, os, pty, select, struct, sys, termios, time, tty

def main() -> None:
    cols, rows, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    cmd = sys.argv[sys.argv.index('--') + 1:]
    pid, fd = pty.fork()
    if pid == 0:  # child: size its terminal before the program can look
        fcntl.ioctl(0, termios.TIOCSWINSZ, struct.pack('HHHH', rows, cols, 0, 0))
        os.execvp(cmd[0], cmd)
    saved = termios.tcgetattr(0)
    tty.setraw(0)
    start, events, utf8 = time.monotonic(), [], codecs.getincrementaldecoder('utf-8')('replace')
    try:
        while True:
            try:
                ready, _, _ = select.select([fd, 0], [], [], 1)
                if 0 in ready:
                    os.write(fd, os.read(0, 1024))
                if fd not in ready:
                    continue
                data = os.read(fd, 65536)
            except OSError:  # EIO: the program exited and the pty closed
                break
            if not data:
                break
            os.write(1, data)
            events.append([round(time.monotonic() - start, 4), 'o', utf8.decode(data)])
    finally:
        termios.tcsetattr(0, termios.TCSAFLUSH, saved)
    os.waitpid(pid, 0)
    with open(out, 'w') as f:
        f.write(json.dumps({'version': 2, 'width': cols, 'height': rows}) + '\n')
        for e in events:
            f.write(json.dumps(e, ensure_ascii=False) + '\n')
    print(f'{len(events)} events, {events[-1][0] if events else 0:.1f}s -> {out}')

if __name__ == '__main__':
    main()
