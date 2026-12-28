import { describe, expect, it } from "vitest";
import ControllerPlex from "./index.js";

const buildConnectionOptions = (
  ControllerPlex as typeof ControllerPlex & {
    buildConnectionOptions: (servers: unknown[]) => Array<{ value: string; label: string }>;
  }
).buildConnectionOptions;

function labels(servers: unknown[]): string[] {
  return buildConnectionOptions(servers).map((option) => option.label);
}

describe("buildConnectionOptions", () => {
  it("orders one server as local HTTP, local HTTPS, then remote HTTPS", () => {
    const servers = [
      {
        name: "Home",
        clientIdentifier: "home-id",
        connections: [
          {
            protocol: "https",
            local: true,
            address: "192.168.1.143",
            port: 32400,
            uri: "https://192-168-1-143.abc.plex.direct:32400",
          },
          {
            protocol: "https",
            local: false,
            address: "203.0.113.10",
            port: 32400,
            uri: "https://203-0-113-10.abc.plex.direct:32400",
          },
        ],
      },
    ];

    expect(labels(servers)).toEqual([
      "Home — local HTTP (192.168.1.143:32400)",
      "Home — local HTTPS (192-168-1-143.abc.plex.direct:32400)",
      "Home — remote HTTPS (203-0-113-10.abc.plex.direct:32400)",
    ]);
  });

  it("groups connections by server before applying the protocol order", () => {
    const servers = [
      {
        name: "Home",
        clientIdentifier: "home-id",
        connections: [
          {
            protocol: "https",
            local: true,
            address: "192.168.1.143",
            port: 32400,
            uri: "https://192-168-1-143.aaa.plex.direct:32400",
          },
          {
            protocol: "https",
            local: false,
            address: "203.0.113.10",
            port: 32400,
            uri: "https://203-0-113-10.aaa.plex.direct:32400",
          },
        ],
      },
      {
        name: "Studio",
        clientIdentifier: "studio-id",
        connections: [
          {
            protocol: "http",
            local: true,
            address: "192.168.1.50",
            port: 32400,
            uri: "http://192.168.1.50:32400",
          },
          {
            protocol: "https",
            local: true,
            address: "192.168.1.50",
            port: 32400,
            uri: "https://192-168-1-50.bbb.plex.direct:32400",
          },
          {
            protocol: "https",
            local: false,
            address: "198.51.100.20",
            port: 32400,
            uri: "https://198-51-100-20.bbb.plex.direct:32400",
          },
        ],
      },
    ];

    expect(labels(servers)).toEqual([
      "Home — local HTTP (192.168.1.143:32400)",
      "Home — local HTTPS (192-168-1-143.aaa.plex.direct:32400)",
      "Home — remote HTTPS (203-0-113-10.aaa.plex.direct:32400)",
      "Studio — local HTTP (192.168.1.50:32400)",
      "Studio — local HTTPS (192-168-1-50.bbb.plex.direct:32400)",
      "Studio — remote HTTPS (198-51-100-20.bbb.plex.direct:32400)",
    ]);
  });

  it("keeps the lower 192.168 third-octet host when a server advertises duplicate local HTTPS URIs", () => {
    const servers = [
      {
        name: "Home",
        clientIdentifier: "home-id",
        connections: [
          {
            protocol: "https",
            local: true,
            address: "192.168.16.2",
            port: 32400,
            uri: "https://192-168-16-2.abc.plex.direct:32400",
          },
          {
            protocol: "https",
            local: true,
            address: "192.168.1.143",
            port: 32400,
            uri: "https://192-168-1-143.abc.plex.direct:32400",
          },
        ],
      },
    ];

    expect(labels(servers)).toEqual([
      "Home — local HTTP (192.168.1.143:32400)",
      "Home — local HTTPS (192-168-1-143.abc.plex.direct:32400)",
    ]);
  });
});
