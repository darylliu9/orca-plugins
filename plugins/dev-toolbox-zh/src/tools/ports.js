// Well-known and common development ports: what usually listens there.

export const PORTS = [
  [20, 'tcp', 'FTP data', '主动模式 FTP 数据传输', 'Active-mode FTP transfers.'],
  [21, 'tcp', 'FTP', '明文文件传输控制通道', 'File transfer control channel; plain text.'],
  [22, 'tcp', 'SSH', '安全终端、SFTP、scp 和 Git', 'Secure shell, SFTP, scp, Git over SSH.'],
  [23, 'tcp', 'Telnet', '未加密的远程终端', 'Unencrypted remote shell; avoid.'],
  [25, 'tcp', 'SMTP', '服务器之间的邮件传输', 'Mail between servers; often blocked for home and cloud hosts.'],
  [53, 'tcp/udp', 'DNS', '域名解析', 'Name resolution.'],
  [67, 'udp', 'DHCP server', '分配 IP 地址，客户端使用 68', 'Hands out IP addresses (client side is 68).'],
  [69, 'udp', 'TFTP', '简单文件传输，常用于网络引导', 'Trivial file transfer, as for network boot.'],
  [80, 'tcp', 'HTTP', '明文网页服务', 'The web, unencrypted.'],
  [110, 'tcp', 'POP3', '明文邮件下载', 'Mail download, plain text.'],
  [123, 'udp', 'NTP', '网络时间同步', 'Clock synchronisation.'],
  [143, 'tcp', 'IMAP', '邮件访问，可使用 STARTTLS', 'Mail access, plain text or STARTTLS.'],
  [161, 'udp', 'SNMP', '网络设备监控', 'Network device monitoring.'],
  [389, 'tcp', 'LDAP', '目录查询，如 Active Directory 和 OpenLDAP', 'Directory lookups (Active Directory, OpenLDAP).'],
  [443, 'tcp/udp', 'HTTPS', 'TLS 加密的网页服务，HTTP/3 使用 UDP', 'The web over TLS; UDP for HTTP/3 (QUIC).'],
  [445, 'tcp', 'SMB', 'Windows 文件共享，避免公网暴露', 'Windows file sharing; never expose to the internet.'],
  [465, 'tcp', 'SMTPS', '隐式 TLS 邮件提交', 'Mail submission over implicit TLS.'],
  [514, 'udp', 'Syslog', '日志转发', 'Log forwarding.'],
  [587, 'tcp', 'SMTP submission', '客户端提交邮件，支持 STARTTLS', 'Mail from clients and apps, with STARTTLS.'],
  [636, 'tcp', 'LDAPS', '基于 TLS 的目录服务', 'LDAP over TLS.'],
  [873, 'tcp', 'rsync', '文件同步守护进程', 'rsync daemon.'],
  [993, 'tcp', 'IMAPS', '基于 TLS 的 IMAP', 'IMAP over TLS.'],
  [995, 'tcp', 'POP3S', '基于 TLS 的 POP3', 'POP3 over TLS.'],
  [1080, 'tcp', 'SOCKS proxy', 'SOCKS4/5 代理，例如 ssh -D', 'SOCKS4/5, as from ssh -D.'],
  [1194, 'udp', 'OpenVPN', 'OpenVPN 默认端口', 'OpenVPN default.'],
  [1433, 'tcp', 'SQL Server', '微软 SQL Server 数据库', 'Microsoft SQL Server.'],
  [1521, 'tcp', 'Oracle', 'Oracle 数据库监听器', 'Oracle Database listener.'],
  [1883, 'tcp', 'MQTT', '物联网消息服务，TLS 端口为 8883', 'IoT messaging (8883 with TLS).'],
  [2049, 'tcp', 'NFS', '网络文件系统', 'Network file system.'],
  [2181, 'tcp', 'ZooKeeper', 'ZooKeeper 客户端', 'Client port.'],
  [2375, 'tcp', 'Docker API', '未启用 TLS 的 Docker 管理接口，切勿公开', 'Docker daemon without TLS: root access to the host, never expose it.'],
  [2376, 'tcp', 'Docker API (TLS)', '启用 TLS 的 Docker 管理接口', 'Docker daemon with TLS.'],
  [2379, 'tcp', 'etcd', '客户端 API，节点通信使用 2380', 'Client API (2380 for peers).'],
  [3000, 'tcp', 'Dev server', 'Node、Next.js、Rails 和 Grafana 默认端口', 'Node, Next.js, Rails, Grafana default.'],
  [3001, 'tcp', 'Dev server', '第二个 Node 或 React 应用', 'Second Node or React app.'],
  [3306, 'tcp', 'MySQL', 'MySQL 和 MariaDB 数据库', 'MySQL and MariaDB.'],
  [3389, 'tcp', 'RDP', 'Windows 远程桌面', 'Windows Remote Desktop.'],
  [4000, 'tcp', 'Dev server', 'Jekyll 和 Phoenix 等开发服务', 'Jekyll, Phoenix and others.'],
  [4200, 'tcp', 'Angular', 'ng serve 默认端口', 'ng serve default.'],
  [4222, 'tcp', 'NATS', '客户端连接', 'Client connections.'],
  [4317, 'tcp', 'OTLP gRPC', 'OpenTelemetry 采集器，HTTP 使用 4318', 'OpenTelemetry collector (4318 for HTTP).'],
  [5000, 'tcp', 'Dev server', 'Flask、ASP.NET 和 macOS 隔空播放', 'Flask, ASP.NET; AirPlay Receiver on macOS also takes it.'],
  [5037, 'tcp', 'adb', 'Android 调试桥服务端', 'Android Debug Bridge server.'],
  [5173, 'tcp', 'Vite', 'Vite 开发服务，预览端口为 4173', 'Vite dev server (4173 for preview).'],
  [5432, 'tcp', 'PostgreSQL', 'Postgres 数据库', 'Postgres.'],
  [5555, 'tcp', 'adb over Wi-Fi', 'Android 无线调试及 Prisma Studio', 'Android wireless debugging; Prisma Studio too.'],
  [5601, 'tcp', 'Kibana', 'Kibana 网页界面', 'Kibana web UI.'],
  [5672, 'tcp', 'RabbitMQ', 'AMQP 消息服务，管理页面使用 15672', 'AMQP (15672 for the management UI).'],
  [5900, 'tcp', 'VNC', '远程桌面，显示器 :0', 'Remote desktop (display :0).'],
  [6006, 'tcp', 'Storybook / TensorBoard', '默认服务端口', 'Storybook and TensorBoard default.'],
  [6379, 'tcp', 'Redis', 'Redis 和 Valkey 数据库', 'Redis and Valkey.'],
  [6443, 'tcp', 'Kubernetes API', 'Kubernetes 控制平面接口', 'kube-apiserver.'],
  [7000, 'tcp', 'macOS AirPlay', '隔空播放接收器及 Cassandra 节点通信', 'AirPlay Receiver on macOS; Cassandra inter-node too.'],
  [8000, 'tcp', 'Dev server', 'Django、Python HTTP 服务和 Laravel', 'Django, python -m http.server, Laravel artisan serve.'],
  [8080, 'tcp', 'HTTP alternate', 'Tomcat、Jenkins、代理和 Spring Boot', 'Tomcat, Jenkins, proxies, Spring Boot.'],
  [8081, 'tcp', 'Metro / alt HTTP', 'React Native 打包服务', 'React Native Metro bundler.'],
  [8086, 'tcp', 'InfluxDB', 'InfluxDB 的 HTTP 接口', 'InfluxDB HTTP API.'],
  [8443, 'tcp', 'HTTPS alternate', 'Tomcat 和管理控制台', 'Tomcat, admin consoles.'],
  [8500, 'tcp', 'Consul', 'Consul HTTP 接口和网页界面', 'Consul HTTP API and UI.'],
  [8888, 'tcp', 'Jupyter', 'Jupyter Notebook 和 Lab', 'Jupyter Notebook and Lab.'],
  [9000, 'tcp', 'PHP-FPM / MinIO', 'PHP-FPM、MinIO 接口和 SonarQube', 'PHP-FPM, MinIO API, SonarQube.'],
  [9090, 'tcp', 'Prometheus', 'Prometheus 服务及 Cockpit', 'Prometheus server; Cockpit too.'],
  [9092, 'tcp', 'Kafka', 'Kafka 消息代理', 'Kafka broker.'],
  [9093, 'tcp', 'Alertmanager', 'Prometheus 告警管理', 'Prometheus Alertmanager.'],
  [9100, 'tcp', 'Node exporter', 'Prometheus 节点指标及原始打印', 'Prometheus node exporter; raw printing too.'],
  [9200, 'tcp', 'Elasticsearch', 'REST 接口，节点通信使用 9300，OpenSearch 也使用此端口', 'REST API (9300 between nodes); OpenSearch too.'],
  [9229, 'tcp', 'Node inspector', 'Node 调试器', 'node --inspect debugger.'],
  [9418, 'tcp', 'Git', 'Git 协议守护进程', 'git:// daemon.'],
  [11211, 'tcp', 'Memcached', '分布式缓存', 'Memcached.'],
  [11434, 'tcp', 'Ollama', '本地模型 API', 'Ollama local model API.'],
  [19000, 'tcp', 'Expo', 'Expo 开发工具，新版本使用 8081', 'Expo dev tools (8081 in newer versions).'],
  [25565, 'tcp', 'Minecraft', 'Minecraft Java 服务器', 'Minecraft Java server.'],
  [27017, 'tcp', 'MongoDB', 'MongoDB 数据库', 'MongoDB.'],
  [51820, 'udp', 'WireGuard', 'WireGuard 默认端口', 'WireGuard default.']
]

/** Ports matching a number, a range like 8000-8999, or words in the service or notes. */
export function searchPorts(query) {
  const q = String(query).trim().toLowerCase().replace(/^(port\s+|:)/, '')
  if (!q) return PORTS
  const range = q.match(/^(\d+)\s*[-–]\s*(\d+)$/)
  if (range) return PORTS.filter(([port]) => port >= Number(range[1]) && port <= Number(range[2]))
  if (/^\d+$/.test(q)) {
    const exact = PORTS.filter(([port]) => port === Number(q))
    return exact.length ? exact : PORTS.filter(([port]) => String(port).startsWith(q))
  }
  const words = q.split(/\s+/)
  return PORTS.filter(([port, proto, name, about, keywords]) => words.every((word) => `${port} ${proto} ${name} ${about} ${keywords}`.toLowerCase().includes(word)))
}

/** Where a port number falls in the IANA ranges. */
export function portRange(port) {
  if (!Number.isInteger(port) || port < 0 || port > 65535) return '端口范围为 0 至 65535。'
  if (port < 1024) return '系统端口（0–1023），Linux 下通常需要 root 或 CAP_NET_BIND_SERVICE 权限。'
  if (port < 49152) return '注册端口（1024–49151）。'
  return '动态或私有端口（49152–65535），系统可分配给出站连接。'
}
