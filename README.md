# Volumio Plex Plugin

A Volumio music service plugin that lets you browse and play music from your Plex Media Server.

## Features

- Stream music directly from Plex via MPD (native Volumio music playback)
- Browse Plex music libraries and albums
- Browse Plex playlists
- Search for tracks and albums
- Tested on Volumio 3 and works on node 14+.

## Prerequisites

- A running Volumio 3 or higher device (Node 14+, ARM or x86)
- A Plex Media Server on your network with at least one music library
- A Plex account or authentication token ([how to find your token](https://support.plex.tv/articles/204059436/))

## Development/Building

The plugin must be built on your development machine before deploying to Volumio. TypeScript is not installed on the device.

```bash
# Install dependencies
npm install

# Compile TypeScript to CommonJS in dist/
npm run build

# Run tests (optional)
npm test
```

## Installing on Volumio

Two ways to install: download a pre-built release zip, or clone the repo. Both use Volumio's own `volumio plugin install` command, which copies the plugin into place (`/data/plugins/music_service/plex/`), runs `install.sh`, and registers it — no manual file copying or directory creation needed.

### Option 1: Download a release zip

1. Download the latest `plex-<version>.zip` from [Releases](https://github.com/mochan-b/plex-volumio/releases).
2. Copy it to the Volumio device and extract it:

```bash
scp plex-<version>.zip volumio@<VOLUMIO_IP>:~/
ssh volumio@<VOLUMIO_IP>
unzip plex-<version>.zip -d plex
cd plex
```

3. Install through Volumio's plugin system:

```bash
volumio plugin install
```

### Option 2: Clone the git repo

1. On the Volumio device (or any machine with git), clone the repo and switch to the `release` branch, which ships a pre-built `dist/`:

```bash
git clone https://github.com/mochan-b/plex-volumio.git
cd plex-volumio
git checkout release
```

2. Install:

```bash
volumio plugin install
```

After either option, enable the plugin from the UI under **Settings > Plugins > Installed Plugins**.

> **Updating an existing install**: after replacing the plugin files, disable and re-enable the plugin (or run `volumio vrestart`) so Volumio reloads the new code.

## Configuration

Go to **Settings > Plugins > Installed Plugins** in the Volumio UI and click **Settings** on the Plex plugin. The settings page has four sections.

### Plex Login

The easiest way to connect. Authenticates via plex.tv without needing to find your token manually.

1. Click **Login with Plex** — a unique auth URL is generated and shown in the field below the button
2. Open that URL in a browser and sign in to your Plex account
3. Return to Volumio and click **Check Login Status** — the plugin fetches your token and lists your available servers
4. Select your server from the dropdown and click **Apply Server**

### Connection (manual)

Enter your server details directly if you already have a token or prefer not to use the login flow.

| Field | Description | Default |
|-------|-------------|---------|
| **Host** | Hostname or IP address of your Plex server | — |
| **Port** | Plex server port | `32400` |
| **Token** | Your Plex authentication token | — |
| **HTTPS** | Connect using HTTPS instead of HTTP | off |

### Browse Options

| Field | Description | Default |
|-------|-------------|---------|
| **Shuffle** | Randomise track order when adding an album or playlist to the queue | off |
| **Page size** | Number of items fetched per page when browsing large libraries (10–1000) | `100` |

### Playback Options

| Field | Description | Default |
|-------|-------------|---------|
| **Gapless playback** | Play tracks back-to-back without silence between them | on |
| **Crossfade** | Fade between tracks instead of cutting | off |
| **Crossfade duration** | Length of the crossfade in seconds (1–12). Visible only when Crossfade is on | `5` |

After saving any section, "Plex" will appear (or remain) in the browse menu.

## Uninstalling

From the Volumio UI: **Settings > Plugins > Installed Plugins**, click the uninstall button on the Plex plugin.

Or manually:

```bash
rm -rf /data/plugins/music_service/plex
rm -rf /data/configuration/plugins/music_service/plex
sudo systemctl restart volumio
```

## Developer Notes

- Added shuffle function that mimics the behavior of Plex's shuffle (Fisher-Yates algorithm) but is added as an entry inside playlists and albums. It can turned off inside the plugin settings.
- Added crossfade option but it is not strongly supported by Volumio and might not behave as expected. The plugin will attempt to overlap tracks by the specified duration, but due to technical limitations, the maximum effective crossfade is probably around 2 seconds. Perhaps future versions of Volumio will have better support for crossfading.
- Supports reporting back to the server when tracks are played. It should show up in the Plex dashboard. It will update play counts, last played and scrobbling if that is set up. To enable this, go to the Plex plugin settings and turn on "Send Playback Data to Plex" in settings.