import { expect, test, vi } from "vitest";
import { phoneServer, privateAddress } from "../../scripts/iphone.mjs";

test("selects a private LAN address and skips loopback, tunnels and public addresses", () => {
  const interfaces = {
    lo0: [{ internal: true, address: "127.0.0.1" }],
    utun0: [{ address: "10.1.1.1" }],
    en0: [{ address: "203.0.113.1" }],
  };
  expect(privateAddress(interfaces)).toBeUndefined();
  interfaces.en1 = [{ address: "172.16.0.2" }];
  expect(privateAddress(interfaces)).toBe("172.16.0.2");
  interfaces.en0.push({ address: "192.168.0.2" });
  expect(privateAddress(interfaces)).toBe("192.168.0.2");
});

test("only serves the phone preview and icons at the selected host", async () => {
  const host = "192.168.0.2:4173";
  const readPreview = vi.fn().mockResolvedValue("<title>Cromazo</title>");
  const server = await phoneServer(host, readPreview);
  async function request(url, method = "GET", hostname = host) {
    const response = { writeHead: vi.fn().mockReturnThis(), end: vi.fn() };
    await server.listeners("request")[0](
      { url, method, headers: { host: hostname } },
      response,
    );
    return response;
  }
  const page = await request("/");
  expect(page.writeHead).toHaveBeenCalledWith(
    200,
    expect.objectContaining({ "Cache-Control": "no-store" }),
  );
  expect(page.end).toHaveBeenCalledWith(
    expect.stringContaining('href="/apple-touch-icon.png"'),
  );
  for (const url of [
    "/apple-touch-icon.png",
    "/apple-touch-icon-precomposed.png",
    "/favicon.ico",
  ]) {
    expect((await request(url)).writeHead).toHaveBeenCalledWith(
      200,
      expect.objectContaining({ "Content-Type": "image/png" }),
    );
  }
  for (const result of [
    request("/.env"),
    request("/../package.json"),
    request("/", "POST"),
    request("/", "GET", "example.org"),
  ]) {
    expect((await result).writeHead).toHaveBeenCalledWith(404);
    expect((await result).end).toHaveBeenCalledWith();
  }
  expect(readPreview).toHaveBeenCalledTimes(1);
  readPreview.mockResolvedValueOnce("<title>Cromazo</title>Actualizado");
  expect((await request("/")).end).toHaveBeenCalledWith(
    expect.stringContaining("Actualizado"),
  );
  readPreview.mockRejectedValueOnce(new Error("Missing file"));
  expect((await request("/")).writeHead).toHaveBeenCalledWith(
    503,
    expect.anything(),
  );
});
