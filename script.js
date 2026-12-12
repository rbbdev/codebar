document.addEventListener('DOMContentLoaded', () => {

/************************************************************************************************************************** */
/************************************************************************************************************************** */

  // Obtener elementos del DOM
  const btnOption = document.getElementById('btnOpcion');
  const locationOption = document.getElementById('divLocation');
  const textOption = document.getElementById('divTxt');
  
  const barcodeInput = document.getElementById('barcodeInput');
  const generateBtn = document.getElementById('generateBtn');
  const clearBtn = document.getElementById('clearBtn');
  const barcodeDisplay = document.getElementById('barcodeDisplay');

  const dockInboundCode = document.getElementById('generatedockInbound');
  const inServiceCode = document.getElementById('generateInService');
  
  // Mensaje inicial
  barcodeDisplay.innerHTML = '<p class="placeholder-message">El código de barras aparecerá aquí</p>';

  // Event listeners
  generateBtn.addEventListener('click', generateBarcode);
  clearBtn.addEventListener('click', clearInput);
  dockInboundCode.addEventListener('click',generateInboundCode);
  inServiceCode.addEventListener('click',generateInService);

  // Botón Opcion: muestra el div que corresponda a la acción
  btnOption.addEventListener('click', () => {
    // clearInput();
    barcodeInput.focus();
    var optionEnabled = btnOption.innerText;

    if (optionEnabled=="Ubicación"){
      btnOption.innerText = "Texto";
      barcodeInput.placeholder = "Ubicación a transformar";
    }
    else{
      btnOption.innerText = "Ubicación";
      barcodeInput.placeholder = "Dato a transformar";
      barcodeInput.value = "";
    }
    locationOption.hidden = !locationOption.hidden;
  });

  function generateInboundCode() {
    barcodeInput.value = "DOCK - INBOUND";
    generateBarcode();
  }

  function generateInService() {
    barcodeInput.value = "HOLD-MAIN";
    generateBarcode();
  }

  // Función para generar el código de barras
  function generateBarcode() {
    const value = barcodeInput.value.trim();
    
    // Validar que el campo no esté vacío
    if (value === '') {
      barcodeDisplay.innerHTML = '<p style="color: #e74c3c;">Por favor, ingrese un valor</p>';
      return;
    }
    
    // Limpiar el contenedor
    barcodeDisplay.innerHTML = '';
    
    try {
      // Crear elemento SVG para el código de barras
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      barcodeDisplay.appendChild(svg);
      
      // Generar código de barras usando JsBarcode
      JsBarcode(svg, value, {
          format: 'CODE128',
          width: 2,
          height: 100,
          displayValue: true,
          fontSize: 14,
          margin: 10
      });
    } catch (error) {
      // Mostrar error si el valor no es válido
      barcodeDisplay.innerHTML = '<p style="color: #e74c3c;">Error: No se pudo generar el código de barras. Verifique el valor ingresado.</p>';
      console.error('Error al generar código de barras:', error);
    }
  }

  // Función para limpiar el input y resetear
  function clearInput() {
      barcodeInput.value = '';
      barcodeDisplay.innerHTML = '<p class="placeholder-message">El código de barras aparecerá aquí</p>';
      barcodeInput.focus();
  }



  // Permitir generar con Enter
  barcodeInput.addEventListener('keypress', function(event) {
      if (event.key === 'Enter') {
          generateBarcode();
      }
  });

  // Enfocar el input al cargar la página
  window.addEventListener('load', function() {
      barcodeInput.focus();
  });





  /**************************************************************************************************************************
  --------------------------------------------------------------------------------------------------------------------------*/


  // ==========================================
  // PARÁMETROS CONFIGURABLES DEL SELECTOR
  // ==========================================
  const pickerConfig = {
    itemHeight: 30,
    visibleItems: 5,
    result: {
      title: 'Ubicación seleccionada:',
      separator: '-',
      includeLabel: false, // true para mostrar "Hora: 09", false para mostrar solo "09"
      // Función opcional para personalizar la salida visual en resultadoLabel:
      // recibe (itemsMap, itemsArray) y debe retornar un string
      formatter: null
    },
    fields: [
      {
        id: 'Pasillo',
        label: 'Aisle',
        min: 1,
        max: 16,
        step: 1,
        padLength: 3, // Rellena con ceros hasta 3 dígitos -> "2" a "002"
        padChar: '0',
        initial: 1
      },
      {
        id: 'Bahia',
        label: 'Rack',
        min: 1,
        max: 12,
        step: 1,
        padLength: 2, 
        padChar: '0',
        initial: 1
      },
      {
        id: 'Nivel',
        label: 'Level',
        min: 1,
        max: 6,
        step: 1,
        prefix: '',
        padLength: 1, 
        padChar: '0',
        initial: 1
      }
    ]
  };

  // ==========================================
  // GENERACIÓN Y LÓGICA DEL SELECTOR
  // ==========================================
  const wrapper = document.getElementById('pickerWrapper');
  const highlight = document.getElementById('selectionHighlight');
  const resultadoEl = document.getElementById('resultado');
  const barcodeInputText = document.getElementById('barcodeInput');
  const { itemHeight, visibleItems, fields, result } = pickerConfig;

  document.documentElement.style.setProperty('--item-height', `${itemHeight}px`);
  document.documentElement.style.setProperty('--visible-items', `${visibleItems}`);
  highlight.style.height = `${itemHeight}px`;

  // Aplica relleno a la izquierda manteniendo signo negativo o parte decimal si existe
  function aplicarRelleno(rawStr, padLength, padChar = '0') {
    const length = Number(padLength) || 0;
    if (length <= 0) return rawStr;

    const match = String(rawStr).match(/^(-?)(\d+)(\.\d+)?$/);
    if (!match) {
      return String(rawStr).padStart(length, padChar);
    }

    const [, sign, intPart, decPart = ''] = match;
    const paddedInt = intPart.padStart(length, padChar);
    return `${sign}${paddedInt}${decPart}`;
  }

  function generarOpciones(field) {
    if (Array.isArray(field.options)) {
      return field.options.map(opt => {
        const paddedValue = aplicarRelleno(String(opt), field.padLength, field.padChar);
        return {
          label: `${field.prefix ?? ''}${paddedValue}${field.suffix ?? ''}`,
          value: opt,
          paddedValue
        };
      });
    }

    const min = Number(field.min ?? 0);
    const max = Number(field.max ?? 10);
    const step = Number(field.step ?? 1) || 1;
    const prefix = field.prefix ?? '';
    const suffix = field.suffix ?? '';

    const decimals = (String(step).split('.')[1] || '').length;
    const factor = Math.pow(10, decimals);

    const list = [];
    const direction = max >= min ? 1 : -1;
    const absStep = Math.abs(step);

    for (
      let current = min;
      direction > 0 ? current <= max + 1e-9 : current >= max - 1e-9;
      current = Math.round((current + direction * absStep) * factor) / factor
    ) {
      const cleanVal = Math.round(current * factor) / factor;
      const paddedValue = aplicarRelleno(String(cleanVal), field.padLength, field.padChar);

      list.push({
        label: `${prefix}${paddedValue}${suffix}`,
        value: cleanVal,
        paddedValue
      });
    }

    return list;
  }

  const estadoSeleccion = {};
  const columnsMeta = [];

  // Retorna los valores seleccionados (raw, padded y formatted) para consumo externo
  function obtenerSeleccion() {
    const porId = {};
    const lista = columnsMeta.map(({ field }) => {
      const sel = estadoSeleccion[field.id];
      const entry = {
        id: field.id,
        label: field.label,
        rawValue: sel ? sel.value : null,
        paddedValue: sel ? sel.paddedValue : null,
        formatted: sel ? sel.label : '-'
      };
      porId[field.id] = entry;
      return entry;
    });

    return { byId: porId, list: lista };
  }

  fields.forEach(field => {
    const options = generarOpciones(field);

    const column = document.createElement('div');
    column.className = 'wheel-column';
    column.id = field.id;
    column.dataset.label = field.label;

    const topSpacer = document.createElement('div');
    topSpacer.className = 'wheel-spacer';
    column.appendChild(topSpacer);

    const itemElements = [];
    options.forEach((opt, index) => {
      const item = document.createElement('div');
      item.className = 'wheel-item';
      item.textContent = opt.label;
      item.dataset.value = opt.value;
      item.dataset.padded = opt.paddedValue;

      item.addEventListener('click', () => {
        column.scrollTo({
          top: index * itemHeight,
          behavior: 'smooth'
        });
      });

      column.appendChild(item);
      itemElements.push(item);
    });

    const bottomSpacer = document.createElement('div');
    bottomSpacer.className = 'wheel-spacer';
    column.appendChild(bottomSpacer);

    wrapper.appendChild(column);
    columnsMeta.push({ field, column, options, itemElements });

    let initialIndex = 0;
    if (field.initial !== undefined) {
      const foundIdx = options.findIndex(
        o => o.value === field.initial || o.paddedValue === String(field.initial) || o.label === String(field.initial)
      );
      if (foundIdx !== -1) initialIndex = foundIdx;
    }

    column.scrollTop = initialIndex * itemHeight;
    estadoSeleccion[field.id] = options[initialIndex] ?? null;

    column.addEventListener('scroll', () => {
      const maxIndex = Math.max(0, options.length - 1);
      const rawIndex = Math.round(column.scrollTop / itemHeight);
      const index = Math.max(0, Math.min(maxIndex, rawIndex));

      itemElements.forEach((el, idx) => {
        el.classList.toggle('active', idx === index);
      });

      estadoSeleccion[field.id] = options[index] ?? null;
      renderResultado();
    });

    let isDown = false;
    let startY = 0;
    let startScrollTop = 0;

    column.addEventListener('mousedown', (e) => {
      isDown = true;
      startY = e.pageY - column.offsetTop;
      startScrollTop = column.scrollTop;
      column.style.scrollSnapType = 'none';
    });

    const stopDragging = () => {
      if (!isDown) return;
      isDown = false;
      column.style.scrollSnapType = 'y mandatory';
      const maxIndex = Math.max(0, options.length - 1);
      const nearestIndex = Math.max(0, Math.min(maxIndex, Math.round(column.scrollTop / itemHeight)));
      column.scrollTo({
        top: nearestIndex * itemHeight,
        behavior: 'smooth'
      });
    };

    column.addEventListener('mouseleave', stopDragging);
    column.addEventListener('mouseup', stopDragging);

    column.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const y = e.pageY - column.offsetTop;
      const walk = (y - startY) * 1.5;
      column.scrollTop = startScrollTop - walk;
    });
  });

  function renderResultado() {
    const seleccion = obtenerSeleccion();
    const separator = result?.separator ?? ' - ';
    const includeLabel = Boolean(result?.includeLabel);

    const texto = seleccion.list
      .map(item => (includeLabel ? `${item.label}: ${item.formatted}` : item.formatted))
      .join(separator);

      // resultadoEl.textContent = texto;
      if(btnOption.innerText=="Texto"){
        barcodeInputText.value = texto;
      }   
  
  }

  columnsMeta.forEach(({ column, options, itemElements }) => {
    const maxIndex = Math.max(0, options.length - 1);
    const index = Math.max(0, Math.min(maxIndex, Math.round(column.scrollTop / itemHeight)));
    itemElements.forEach((el, idx) => el.classList.toggle('active', idx === index));
  });

  renderResultado();

  // Exponer en window por si quieres leer el estado desde otro script o evento
  window.pickerSeleccion = obtenerSeleccion;
});