export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const dns = await import("node:dns");
    const net = await import("node:net");

    // Prefer IPv4 over broken/blackholed IPv6 routes on Linux/ISP networks
    dns.setDefaultResultOrder("ipv4first");

    // Node's default 250ms Happy Eyeballs attempt timeout aborts valid TCP handshakes
    // on higher-latency connections (causing ~500ms AggregateError ETIMEDOUT in fetch)
    if (typeof net.setDefaultAutoSelectFamilyAttemptTimeout === "function") {
      net.setDefaultAutoSelectFamilyAttemptTimeout(5000);
    }
  }
}
