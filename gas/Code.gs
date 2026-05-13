function doGet(e) {
  var props = PropertiesService.getScriptProperties()
  var url = props.getProperty('PRISMA4_API_URL')
  var token = props.getProperty('PRISMA4_API_TOKEN')

  if (!url) {
    return ContentService.createTextOutput(
      JSON.stringify({ success: false, error: 'PRISMA4_API_URL não configurada' }),
    ).setMimeType(ContentService.MimeType.JSON)
  }

  var headers = {}
  if (token) headers['Authorization'] = 'Bearer ' + token

  var res = UrlFetchApp.fetch(url, {
    method: 'get',
    headers: headers,
    muteHttpExceptions: true,
  })

  var status = res.getResponseCode()
  var body = res.getContentText()

  if (status < 200 || status >= 300) {
    return ContentService.createTextOutput(
      JSON.stringify({ success: false, status: status, body: body }),
    ).setMimeType(ContentService.MimeType.JSON)
  }

  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON)
}

function criarTrigger30Min() {
  var triggers = ScriptApp.getProjectTriggers()
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'atualizarCache') return
  }
  ScriptApp.newTrigger('atualizarCache').timeBased().everyMinutes(30).create()
}

function atualizarCache() {
  doGet({})
}

