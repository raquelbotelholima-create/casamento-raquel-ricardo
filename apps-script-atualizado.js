const SHEET_NAME = 'Página1';

function doGet(e) {
  const presentes = getPresentes_();
  const callback = e && e.parameter && e.parameter.callback;
  const output = callback ? `${callback}(${JSON.stringify(presentes)})` : JSON.stringify(presentes);
  return ContentService
    .createTextOutput(output)
    .setMimeType(callback ? ContentService.MimeType.JAVASCRIPT : ContentService.MimeType.JSON);
}

function doPost(e) {
  let body = {};
  if (e && e.postData && e.postData.contents) {
    try { body = JSON.parse(e.postData.contents); } catch (err) { body = e.parameter || {}; }
  } else {
    body = e.parameter || {};
  }

  const id = body.id;
  const nome = body.nome;
  if (!id || !nome) return jsonResponse_({ success:false, message:'Dados incompletos.' });

  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const data = sheet.getDataRange().getValues();
  const headers = data[0].map(String);

  const idCol = headers.indexOf('id');
  const statusCol = headers.indexOf('status');
  const reservadoPorCol = headers.indexOf('reservado_por');
  const dataReservaCol = headers.indexOf('data_reserva');

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][idCol]) === String(id)) {
      if (String(data[i][statusCol]).toLowerCase() === 'reservado') {
        return jsonResponse_({ success:false, message:'Este presente já foi reservado.' });
      }
      sheet.getRange(i + 1, statusCol + 1).setValue('reservado');
      sheet.getRange(i + 1, reservadoPorCol + 1).setValue(nome);
      sheet.getRange(i + 1, dataReservaCol + 1).setValue(new Date());
      return jsonResponse_({ success:true, message:'Presente reservado com sucesso.' });
    }
  }
  return jsonResponse_({ success:false, message:'Presente não encontrado.' });
}

function getPresentes_() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const data = sheet.getDataRange().getValues();
  const headers = data.shift().map(String);
  return data
    .filter(row => row.some(cell => cell !== ''))
    .map(row => {
      const item = {};
      headers.forEach((header, index) => item[header] = row[index]);
      return item;
    });
}

function jsonResponse_(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
