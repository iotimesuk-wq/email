# DNS Configuration Guide for ZapCrest TempMail (zapcrest.cab)

This guide will help you configure your DNS settings to receive emails at `@zapcrest.cab`.

## Prerequisites

- Access to your DNS management panel (domain registrar or DNS provider)
- A server with a public IP address running the ZapCrest TempMail service
- Server ports 25 (SMTP), 3000 (API), and 3001 (WebSocket) accessible

## Step-by-Step DNS Configuration

### 1. A Record for Mail Server

Create an A record pointing to your server's IP address:

```
Type: A
Name: mail
Value: YOUR_SERVER_IP (e.g., 203.0.113.42)
TTL: 3600 (or Auto)
```

**Example:**
- If your server IP is `203.0.113.42`
- This creates `mail.zapcrest.cab` → `203.0.113.42`

### 2. MX Record (Mail Exchange)

This tells other mail servers where to send emails for `@zapcrest.cab`:

```
Type: MX
Name: @ (or leave blank for root domain)
Priority: 10
Value: mail.zapcrest.cab
TTL: 3600 (or Auto)
```

**Important Notes:**
- The MX record MUST point to a hostname (mail.zapcrest.cab), NOT an IP address
- Priority 10 is standard; lower numbers = higher priority
- Add a trailing dot if required by your DNS provider: `mail.zapcrest.cab.`

### 3. SPF Record (Sender Policy Framework)

SPF helps prevent email spoofing and improves deliverability:

```
Type: TXT
Name: @ (or leave blank for root domain)
Value: v=spf1 a mx ip4:YOUR_SERVER_IP ~all
TTL: 3600
```

**Example with IP 203.0.113.42:**
```
v=spf1 a mx ip4:203.0.113.42 ~all
```

**SPF Mechanisms Explained:**
- `v=spf1` - SPF version 1
- `a` - Allow the domain's A record
- `mx` - Allow the domain's MX records
- `ip4:YOUR_IP` - Allow specific IPv4 address
- `~all` - Soft fail for all others (recommended for testing)
- `-all` - Hard fail (use in production for stricter policy)

### 4. DMARC Record (Domain-based Message Authentication)

DMARC provides reporting and policy for handling failed authentication:

```
Type: TXT
Name: _dmarc
Value: v=DMARC1; p=none; rua=mailto:admin@zapcrest.cab; ruf=mailto:admin@zapcrest.cab; fo=1
TTL: 3600
```

**DMARC Policy Levels:**
- `p=none` - Monitor only (recommended for testing)
- `p=quarantine` - Send suspicious emails to spam
- `p=reject` - Reject suspicious emails (use in production)

### 5. PTR Record (Reverse DNS) - Optional but Recommended

Contact your hosting provider or IP provider to set up reverse DNS:

```
IP: YOUR_SERVER_IP
Hostname: mail.zapcrest.cab
```

This makes `203.0.113.42` → `mail.zapcrest.cab` (reverse lookup)

**Why it matters:**
- Many mail servers check PTR records
- Improves email deliverability
- Reduces spam flags

## Complete DNS Configuration Example

Assuming your server IP is `203.0.113.42`:

| Type | Name | Value | Priority | TTL |
|------|------|-------|----------|-----|
| A | mail | 203.0.113.42 | - | 3600 |
| MX | @ | mail.zapcrest.cab | 10 | 3600 |
| TXT | @ | v=spf1 a mx ip4:203.0.113.42 ~all | - | 3600 |
| TXT | _dmarc | v=DMARC1; p=none; rua=mailto:admin@zapcrest.cab | - | 3600 |

## DNS Provider-Specific Instructions

### Cloudflare

1. Log in to Cloudflare Dashboard
2. Select your domain `zapcrest.cab`
3. Go to DNS → Records
4. Click "Add record" for each entry
5. **Important:** Set the mail subdomain to "DNS only" (grey cloud) not proxied

### Namecheap

1. Log in to Namecheap
2. Domain List → Manage
3. Advanced DNS tab
4. Add records as shown above
5. MX record: Use @ for Host, enter mail.zapcrest.cab for Value

### GoDaddy

1. Log in to GoDaddy
2. My Products → DNS
3. Add records
4. For MX record, use @ and mail.zapcrest.cab

### AWS Route53

```bash
# Using AWS CLI
aws route53 change-resource-record-sets \
  --hosted-zone-id YOUR_ZONE_ID \
  --change-batch file://dns-records.json
```

**dns-records.json:**
```json
{
  "Changes": [
    {
      "Action": "CREATE",
      "ResourceRecordSet": {
        "Name": "mail.zapcrest.cab",
        "Type": "A",
        "TTL": 300,
        "ResourceRecords": [{"Value": "203.0.113.42"}]
      }
    },
    {
      "Action": "CREATE",
      "ResourceRecordSet": {
        "Name": "zapcrest.cab",
        "Type": "MX",
        "TTL": 300,
        "ResourceRecords": [{"Value": "10 mail.zapcrest.cab"}]
      }
    }
  ]
}
```

## Verification Steps

### 1. Check DNS Propagation

Wait 5-15 minutes after making changes, then verify:

```bash
# Check A record
dig A mail.zapcrest.cab

# Check MX record
dig MX zapcrest.cab

# Check TXT/SPF record
dig TXT zapcrest.cab
```

**Expected Output:**
```
; MX Record
zapcrest.cab.  3600  IN  MX  10 mail.zapcrest.cab.

; A Record
mail.zapcrest.cab.  3600  IN  A  203.0.113.42
```

### 2. Online DNS Checker Tools

- **MXToolbox:** https://mxtoolbox.com/SuperTool.aspx?action=mx%3azapcrest.cab
- **DNS Checker:** https://dnschecker.org/
- **IntoDNS:** https://intodns.com/zapcrest.cab

### 3. Test Email Reception

```bash
# Send test email using command line
echo "Test email body" | mail -s "Test" test@zapcrest.cab

# Or use telnet
telnet mail.zapcrest.cab 25
```

**Telnet Test:**
```
EHLO example.com
MAIL FROM: <sender@example.com>
RCPT TO: <test@zapcrest.cab>
DATA
Subject: Test Email
This is a test message.
.
QUIT
```

### 4. Check Server Logs

```bash
# API server logs
docker-compose logs -f api

# SMTP server logs
docker-compose logs -f smtp
```

## Firewall Configuration

Ensure these ports are open on your server:

```bash
# UFW (Ubuntu/Debian)
sudo ufw allow 25/tcp    # SMTP
sudo ufw allow 3000/tcp  # API
sudo ufw allow 3001/tcp  # WebSocket
sudo ufw allow 3002/tcp  # Frontend (optional)

# iptables
sudo iptables -A INPUT -p tcp --dport 25 -j ACCEPT
sudo iptables -A INPUT -p tcp --dport 3000 -j ACCEPT
sudo iptables -A INPUT -p tcp --dport 3001 -j ACCEPT
```

## Troubleshooting

### Emails Not Arriving

1. **Check DNS propagation:**
   ```bash
   dig MX zapcrest.cab +short
   ```
   Should return: `10 mail.zapcrest.cab.`

2. **Verify SMTP server is running:**
   ```bash
   telnet mail.zapcrest.cab 25
   ```

3. **Check firewall:**
   ```bash
   sudo netstat -tulpn | grep :25
   ```

4. **View SMTP logs:**
   ```bash
   docker-compose logs smtp
   ```

### DNS Not Resolving

- Wait 24-48 hours for full propagation
- Clear local DNS cache:
  ```bash
  # Linux
  sudo systemd-resolve --flush-caches

  # macOS
  sudo dscacheutil -flushcache

  # Windows
  ipconfig /flushdns
  ```

### Port 25 Blocked by ISP

Many cloud providers (AWS, GCP, Azure) block port 25 by default:

**Solutions:**
1. Request port 25 to be unblocked (submit support ticket)
2. Use port 587 (submission port) instead
3. Use a relay service like SendGrid or Amazon SES
4. Switch to a VPS provider that allows SMTP (DigitalOcean, Linode, Vultr)

### SPF/DKIM Validation Fails

1. **Verify SPF record:**
   ```bash
   dig TXT zapcrest.cab +short
   ```

2. **Test SPF:**
   - https://mxtoolbox.com/spf.aspx

3. **Common issues:**
   - Multiple SPF records (only one allowed)
   - Syntax errors in SPF string
   - Missing IP address

## Security Best Practices

1. **Enable fail2ban for SMTP:**
   ```bash
   sudo apt install fail2ban
   sudo systemctl enable fail2ban
   ```

2. **Rate limiting:** Already configured in the application

3. **TLS/SSL:** Consider adding SSL certificates:
   ```bash
   sudo certbot --nginx -d zapcrest.cab -d mail.zapcrest.cab
   ```

4. **Monitor logs regularly:**
   ```bash
   tail -f /var/log/mail.log
   ```

## Advanced Configuration

### Adding IPv6 Support

If your server has IPv6:

```
Type: AAAA
Name: mail
Value: YOUR_IPV6_ADDRESS (e.g., 2001:db8::1)
```

Update SPF record:
```
v=spf1 a mx ip4:203.0.113.42 ip6:2001:db8::1 ~all
```

### Multiple MX Records (Redundancy)

For high availability:

```
Type: MX
Priority: 10
Value: mail1.zapcrest.cab

Type: MX
Priority: 20
Value: mail2.zapcrest.cab
```

Lower priority (10) is tried first, higher priority (20) is backup.

### DKIM Setup (Advanced)

Generate DKIM keys:

```bash
opendkim-genkey -t -s mail -d zapcrest.cab
```

Add DKIM TXT record:
```
Type: TXT
Name: mail._domainkey
Value: (from mail.txt file)
```

## Need Help?

- **DNS propagation checker:** https://www.whatsmydns.net/
- **Email delivery tester:** https://www.mail-tester.com/
- **SMTP diagnostics:** https://mxtoolbox.com/diagnostic.aspx

## Summary Checklist

- [ ] A record for mail.zapcrest.cab pointing to server IP
- [ ] MX record for zapcrest.cab pointing to mail.zapcrest.cab
- [ ] SPF TXT record configured
- [ ] DMARC TXT record configured
- [ ] PTR record set up (contact hosting provider)
- [ ] Firewall allows port 25, 3000, 3001
- [ ] DNS propagation verified (dig commands)
- [ ] Test email sent and received successfully
- [ ] SMTP server logs show no errors

---

**Your temporary email service should now be fully operational at `*@zapcrest.cab`!** 🎉
