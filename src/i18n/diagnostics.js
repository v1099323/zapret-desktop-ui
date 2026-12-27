export const diagnostics = {
	ru: {
		diagnosticsEyebrow: 'ПРОВЕРКА СОЕДИНЕНИЯ',
		diagnosticsTitle: 'Диагностика',
		diagnosticsTabLabel: 'Раздел диагностики',
		tabCheckSite: 'Проверить конкретный сайт',
		tabCompareStrategies: 'Сравнить стратегии',
		tabStrategyTests: 'Тесты стратегий',
		checkSiteDescription:
			'Проверка HTTPS-доступности сайта через текущую сеть и активную стратегию.',
		hintEnterSite: 'Введите адрес сайта, чтобы включить проверку.',
		hintStartForCheck:
			'Запустите стратегию или службу Zapret, чтобы проверить доступность через неё.',
		checking: 'Проверяем…',
		checkSiteButton: 'Проверить сайт',
		siteAvailable: 'Доступен · HTTP {status} · {latency} мс',
		siteUnavailable: 'Нет ответа',
		compareDescription:
			'Приложение временно переключит стратегии, проверит сайты и вернёт исходную.',
		compareSitesLabel: 'Сайты для сравнения, по одному на строку',
		hintStartStrategy: 'Сначала запустите стратегию в приложении.',
		hintStopServiceCompare: 'Остановите службу Windows перед сравнением.',
		stoppingCheck: 'Останавливаем…',
		stopCheck: 'Остановить проверку',
		diagnosing: 'Идёт диагностика…',
		findBestConfig: 'Найти лучший конфиг',
		topStrategies: 'Три лучших стратегии',
		sitesAvailable: '{score}/{total} сайтов доступны'
	},
	en: {
		diagnosticsEyebrow: 'CONNECTION CHECK',
		diagnosticsTitle: 'Diagnostics',
		diagnosticsTabLabel: 'Diagnostics section',
		tabCheckSite: 'Check a specific site',
		tabCompareStrategies: 'Compare strategies',
		tabStrategyTests: 'Strategy tests',
		checkSiteDescription:
			'Checks HTTPS availability of a site through the current network and active strategy.',
		hintEnterSite: 'Enter a site address to enable the check.',
		hintStartForCheck: 'Start a strategy or the Zapret service to check availability through it.',
		checking: 'Checking…',
		checkSiteButton: 'Check site',
		siteAvailable: 'Reachable · HTTP {status} · {latency} ms',
		siteUnavailable: 'No response',
		compareDescription:
			'The app will temporarily switch strategies, check the sites, and restore the original one.',
		compareSitesLabel: 'Sites to compare, one per line',
		hintStartStrategy: 'Start a strategy in the app first.',
		hintStopServiceCompare: 'Stop the Windows service before comparing.',
		stoppingCheck: 'Stopping…',
		stopCheck: 'Stop check',
		diagnosing: 'Diagnosing…',
		findBestConfig: 'Find best config',
		topStrategies: 'Top three strategies',
		sitesAvailable: '{score}/{total} sites reachable'
	},
	ja: {
		diagnosticsEyebrow: '接続チェック',
		diagnosticsTitle: '診断',
		diagnosticsTabLabel: '診断セクション',
		tabCheckSite: '特定のサイトをチェック',
		tabCompareStrategies: 'ストラテジーを比較',
		tabStrategyTests: 'ストラテジーテスト',
		checkSiteDescription:
			'現在のネットワークと実行中のストラテジー経由でサイトの HTTPS 到達性を確認します。',
		hintEnterSite: 'サイトのアドレスを入力するとチェックできます。',
		hintStartForCheck:
			'ストラテジーまたは Zapret サービスを起動して、経由の到達性を確認してください。',
		checking: '確認中…',
		checkSiteButton: 'サイトをチェック',
		siteAvailable: 'アクセス可能 · HTTP {status} · {latency} ms',
		siteUnavailable: '応答なし',
		compareDescription: 'アプリが一時的にストラテジーを切り替えてサイトを確認し、元に戻します。',
		compareSitesLabel: '比較するサイト（1 行に 1 件）',
		hintStartStrategy: '先にアプリでストラテジーを起動してください。',
		hintStopServiceCompare: '比較の前に Windows サービスを停止してください。',
		stoppingCheck: '停止中…',
		stopCheck: 'チェックを停止',
		diagnosing: '診断中…',
		findBestConfig: '最適な設定を探す',
		topStrategies: '上位 3 つのストラテジー',
		sitesAvailable: '{total} サイト中 {score} サイトにアクセス可能'
	}
}
