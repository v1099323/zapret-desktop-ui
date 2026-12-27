export const strategyTestEndpoints = [
	['DiscordMain', 'discord.com', 'https://discord.com'],
	['DiscordGateway', 'gateway.discord.gg', 'https://gateway.discord.gg'],
	['DiscordCDN', 'cdn.discordapp.com', 'https://cdn.discordapp.com'],
	['DiscordUpdates', 'updates.discord.com', 'https://updates.discord.com'],
	['YouTubeWeb', 'youtube.com', 'https://youtube.com'],
	['YouTubeShort', 'youtu.be', 'https://youtu.be'],
	['YouTubeImage', 'i.ytimg.com', 'https://i.ytimg.com'],
	['YouTubeVideoRedirect', 'googlevideo.com', null],
	['GoogleMain', 'google.com', 'https://google.com'],
	['GoogleGstatic', 'fonts.gstatic.com', 'https://fonts.gstatic.com'],
	['CloudflareWeb', 'cloudflare.com', 'https://cloudflare.com'],
	['CloudflareCDN', 'cdnjs.cloudflare.com', 'https://cdnjs.cloudflare.com'],
	['CloudflareDNS1111', '1.1.1.1', null, false],
	['CloudflareDNS1001', '1.0.0.1', null, false],
	['GoogleDNS8888', '8.8.8.8', null, false],
	['GoogleDNS8844', '8.8.4.4', null, false]
].map(([name, host, httpUrl, tlsSupported = true]) => ({
	name,
	host,
	httpUrl,
	tlsSupported
}))
