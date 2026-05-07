"""Install dependencies with proxy fully cleared at process level.
Bypasses Windows system proxy that pip reads from registry.
"""
import os, subprocess, sys

# Clear ALL proxy env vars at process level
for key in list(os.environ):
    if 'proxy' in key.lower():
        del os.environ[key]
os.environ['NO_PROXY'] = '*'

req_file = os.path.join(os.path.dirname(__file__), 'requirements.txt')

mirrors = [
    ('https://pypi.tuna.tsinghua.edu.cn/simple', ['pypi.tuna.tsinghua.edu.cn', 'files.pythonhosted.org']),
    ('https://mirrors.aliyun.com/pypi/simple/', ['mirrors.aliyun.com', 'files.pythonhosted.org']),
    ('https://pypi.org/simple/', ['pypi.org', 'files.pythonhosted.org']),
]

for index_url, trusted_hosts in mirrors:
    cmd = [sys.executable, '-m', 'pip', 'install', '-r', req_file, '-q', '-i', index_url]
    for host in trusted_hosts:
        cmd += ['--trusted-host', host]
    if subprocess.call(cmd, env=os.environ) == 0:
        sys.exit(0)

sys.exit(1)
