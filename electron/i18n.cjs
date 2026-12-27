const { uiTranslations } = require('./constants.cjs')
const store = require('./store.cjs')

function getUiText() {
	return uiTranslations[store.activeLanguage] || uiTranslations.ru
}

module.exports = { getUiText }
