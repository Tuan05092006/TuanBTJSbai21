function doGet(e) {
  return getProducts();
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var action = data.action;
    
    if (action == 'add') {
      return addProduct(data);
    } else if (action == 'update') {
      return updateProduct(data);
    } else if (action == 'delete') {
      return deleteProduct(data);
    } else {
      return responseJSON({status: 'error', message: 'Invalid action'});
    }
  } catch (error) {
    return responseJSON({status: 'error', message: error.toString()});
  }
}

function getProducts() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = sheet.getDataRange().getValues();
  var products = [];
  
  // Giả sử dòng 1 là header, dữ liệu bắt đầu từ dòng 2
  for (var i = 1; i < data.length; i++) {
    products.push({
      id: data[i][0],
      name: data[i][1],
      price: data[i][2]
    });
  }
  
  return responseJSON({status: 'success', data: products});
}

function addProduct(data) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  // Tạo ID mới đơn giản bằng timestamp hoặc max ID + 1
  var id = new Date().getTime(); 
  
  sheet.appendRow([id, data.name, data.price]);
  
  return responseJSON({status: 'success', message: 'Product added'});
}

function updateProduct(data) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var rows = sheet.getDataRange().getValues();
  
  for (var i = 1; i < rows.length; i++) {
    if (rows[i][0] == data.id) {
      // Cập nhật dòng (i + 1 vì index bắt đầu từ 0, row bắt đầu từ 1)
      sheet.getRange(i + 1, 2).setValue(data.name);
      sheet.getRange(i + 1, 3).setValue(data.price);
      return responseJSON({status: 'success', message: 'Product updated'});
    }
  }
  
  return responseJSON({status: 'error', message: 'Product not found'});
}

function deleteProduct(data) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var rows = sheet.getDataRange().getValues();
  
  for (var i = 1; i < rows.length; i++) {
    if (rows[i][0] == data.id) {
      sheet.deleteRow(i + 1);
      return responseJSON({status: 'success', message: 'Product deleted'});
    }
  }
  
  return responseJSON({status: 'error', message: 'Product not found'});
}

function responseJSON(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function setupSheet() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  sheet.clear();
  sheet.appendRow(['ID', 'Tên Sản phẩm', 'Giá']);
}
