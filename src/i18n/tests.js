export const tests = {
	ru: {
		strategyTestTitle: 'Полная проверка стратегий',
		strategyTestDescription:
			'Проверяет Discord, YouTube, Google и Cloudflare по HTTP, TLS 1.2/1.3 и ping. Стратегии будут временно переключаться; после теста восстановится исходная.',
		hintStopServiceTest: 'Остановите службу Windows перед тестированием.',
		stopTest: 'Остановить тест',
		testing: 'Идёт тестирование…',
		runTests: 'Запустить тесты ({count} стратегий)',
		testResultsPlaceholder: 'Результаты тестов появятся здесь.',
		scoreLabel: 'Оценка {score}',
		testStarting: 'Запуск тестов стратегий…',
		testStopped: 'Тестирование остановлено пользователем.',
		strategyLaunched: 'Запущена стратегия {strategy}.',
		compareBestResult: 'Лучший результат: {strategy} ({score}/{total} сайтов доступны).',
		compareStopped: 'Проверка остановлена. Исходная стратегия восстановлена.',
		errorComparePrereq:
			'Для сравнения запустите стратегию из приложения и остановите службу Windows.',
		errorTestPrereq: 'Запустите стратегию в приложении и остановите службу Windows перед тестом.',
		errorRestoreStrategy: 'Не удалось вернуть стратегию {strategy}: {error}'
	},
	en: {
		strategyTestTitle: 'Full strategy test',
		strategyTestDescription:
			'Checks Discord, YouTube, Google and Cloudflare over HTTP, TLS 1.2/1.3 and ping. Strategies will be switched temporarily; the original one is restored afterwards.',
		hintStopServiceTest: 'Stop the Windows service before testing.',
		stopTest: 'Stop test',
		testing: 'Testing…',
		runTests: 'Run tests ({count} strategies)',
		testResultsPlaceholder: 'Test results will appear here.',
		scoreLabel: 'Score {score}',
		testStarting: 'Starting strategy tests…',
		testStopped: 'Testing stopped by user.',
		strategyLaunched: 'Strategy {strategy} started.',
		compareBestResult: 'Best result: {strategy} ({score}/{total} sites reachable).',
		compareStopped: 'Check stopped. The original strategy was restored.',
		errorComparePrereq: 'To compare, start a strategy from the app and stop the Windows service.',
		errorTestPrereq: 'Start a strategy in the app and stop the Windows service before testing.',
		errorRestoreStrategy: 'Could not restore strategy {strategy}: {error}'
	},
	ja: {
		strategyTestTitle: 'ストラテジーの完全テスト',
		strategyTestDescription:
			'Discord、YouTube、Google、Cloudflare を HTTP、TLS 1.2/1.3、ping で確認します。ストラテジーは一時的に切り替わり、テスト後に元へ戻ります。',
		hintStopServiceTest: 'テストの前に Windows サービスを停止してください。',
		stopTest: 'テストを停止',
		testing: 'テスト中…',
		runTests: 'テストを実行（ストラテジー {count} 件）',
		testResultsPlaceholder: 'テスト結果はここに表示されます。',
		scoreLabel: 'スコア {score}',
		testStarting: 'ストラテジーテストを開始…',
		testStopped: 'ユーザーがテストを停止しました。',
		strategyLaunched: 'ストラテジー {strategy} を起動しました。',
		compareBestResult: '最良の結果: {strategy}（{total} サイト中 {score} サイトにアクセス可能）。',
		compareStopped: 'チェックを停止しました。元のストラテジーを復元しました。',
		errorComparePrereq:
			'比較するには、アプリからストラテジーを起動し、Windows サービスを停止してください。',
		errorTestPrereq: 'テスト前にアプリでストラテジーを起動し、Windows サービスを停止してください。',
		errorRestoreStrategy: 'ストラテジー {strategy} を復元できませんでした: {error}'
	}
}
