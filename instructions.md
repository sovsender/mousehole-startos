# MouseHole

MouseHole keeps the address MyAnonamouse (MAM) has for your torrent client up to date. Every five minutes it calls MAM's Dynamic Seedbox service, so when your VPN address changes, MAM learns the new one on its own and your tracker keeps accepting your client.

## Documentation

- [MouseHole README](https://github.com/t-mart/mousehole/blob/master/README.md): what MouseHole does and how it decides when to update.
- [Getting your cookie](https://github.com/t-mart/mousehole/blob/master/docs/getting-your-cookie.md): creating the MAM session MouseHole needs.
- [MAM errors](https://github.com/t-mart/mousehole/blob/master/docs/mam-errors.md): what "ASN mismatch" and "Last change too recent" mean and how to fix them.

## What you get on StartOS

- **Web Interface**: where you paste your MAM session cookie, see the address MAM has for you, and press **Update Now**.
- **MAM Registration** health check: shows the address MAM last accepted, or MAM's reason for refusing it.
- Your cookie and MouseHole's history are kept in the service's data and included in its backups.

## Getting set up

1. Run **Set Password** and save the password it shows.
2. Open **Outbound Traffic** for MouseHole and choose the same gateway your torrent client uses, for example your VPN gateway. MouseHole must reach MAM from the same address as your torrent client; otherwise it registers the wrong address.
3. Start MouseHole, open its **Web Interface** and sign in.
4. On MAM, go to **Preferences → Security** and create a session for MouseHole: lock it to the VPN's network (ASN) and allow it to set the Dynamic Seedbox. Copy its cookie (the `mam_id` value). MouseHole's [cookie guide](https://github.com/t-mart/mousehole/blob/master/docs/getting-your-cookie.md) walks through it.
5. Paste the cookie into MouseHole's web interface. The **MAM Registration** check turns green once MAM accepts the address.

## Using MouseHole

- **Set Password** generates a new password for the web interface. Running it again replaces the old one.
- If **MAM Registration** shows "ASN mismatch", the VPN has moved to a network your MAM session does not list. On MAM, open the session's **Manage Session** and add the address shown in the message.
- "MAM allows one change an hour" is not an error. MouseHole tries again on its own.
- If the check shows your home address, MouseHole is not using your VPN gateway; fix it under **Outbound Traffic**.

## Limitations

- MouseHole only registers the address it is seen from. It cannot tell whether your torrent client uses the same gateway; that is up to you.
- The MAM cookie is stored in plain text in the service's data and its backups.
