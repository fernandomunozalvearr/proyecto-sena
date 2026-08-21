import * as XLSX from 'xlsx';

// Interfaces
interface FileUploadState {
  file: File | null;
  isUploading: boolean;
}

class AppUI {
  private state: FileUploadState = {
    file: null,
    isUploading: false
  };
  private clockElem = document.getElementById('clock') as HTMLElement;
  private dropzone = document.getElementById('dropzone') as HTMLElement;
  private fileInput = document.getElementById('fileInput') as HTMLInputElement;
  private dropzoneText = document.getElementById('dropzoneText') as HTMLElement;
  private excelPreview = document.getElementById('excelPreview') as HTMLElement;
  private btnUpload = document.getElementById('btnUpload') as HTMLButtonElement;
  private statusMessage = document.getElementById('statusMessage') as HTMLElement;
  private inputUser = document.getElementById('usuario') as HTMLInputElement;
  private inputPass = document.getElementById('password') as HTMLInputElement;

  constructor() {
    this.initClock();
    this.initFileHandling();
    this.initSubmit();
  }

  // Reloj
  private initClock(): void {
    const updateTime = (): void => {
      const now = new Date();
      this.clockElem.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };
    setInterval(updateTime, 1000);
    updateTime();
  }

  // Arrastrar y Soltar (Drag & Drop)
  private initFileHandling(): void {
    this.dropzone.addEventListener('click', () => this.fileInput.click());

    this.dropzone.addEventListener('dragover', (e: DragEvent) => {
      e.preventDefault();
      this.dropzone.classList.add('dragover');
    });

    this.dropzone.addEventListener('dragleave', () => {
      this.dropzone.classList.remove('dragover');
    });

    this.dropzone.addEventListener('drop', (e: DragEvent) => {
      e.preventDefault();
      this.dropzone.classList.remove('dragover');
      if (e.dataTransfer?.files.length) {
        this.validateAndSetFile(e.dataTransfer.files[0]);
      }
    });

    this.fileInput.addEventListener('change', (e: Event) => {
      const target = e.target as HTMLInputElement;
      if (target.files?.length) {
        this.validateAndSetFile(target.files[0]);
      }
    });
  }

  private validateAndSetFile(file: File): void {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext === 'xls' || ext === 'xlsx') {
      this.state.file = file;
      this.dropzoneText.innerHTML = `Archivo seleccionado: <strong>${file.name}</strong> (${(file.size / 1024).toFixed(1)} KB)`;
      this.statusMessage.textContent = `Archivo "${file.name}" cargado. Listo para procesar.`;
      void this.previewExcel(file);
    } else {
      alert('Solo se permiten archivos Excel en formato .xls o .xlsx');
    }
  }

  private async previewExcel(file: File): Promise<void> {
    this.excelPreview.replaceChildren();
    this.excelPreview.textContent = 'Leyendo información del Excel...';

    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' });
      const previewFragment = document.createDocumentFragment();

      workbook.SheetNames.forEach((sheetName) => {
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
          header: 1,
          defval: ''
        });
        const sheetSection = document.createElement('section');
        const heading = document.createElement('h3');
        heading.textContent = sheetName;
        sheetSection.appendChild(heading);

        if (rows.length === 0) {
          const emptyMessage = document.createElement('p');
          emptyMessage.textContent = 'Esta hoja está vacía.';
          sheetSection.appendChild(emptyMessage);
        } else {
          const table = document.createElement('table');
          rows.forEach((row) => {
            const tableRow = document.createElement('tr');
            row.forEach((cell) => {
              const tableCell = document.createElement('td');
              tableCell.textContent = String(cell ?? '');
              tableRow.appendChild(tableCell);
            });
            table.appendChild(tableRow);
          });
          const tableWrapper = document.createElement('div');
          tableWrapper.className = 'excel-table-wrapper';
          tableWrapper.appendChild(table);
          sheetSection.appendChild(tableWrapper);
        }

        previewFragment.appendChild(sheetSection);
      });

      this.excelPreview.replaceChildren(previewFragment);
      this.statusMessage.textContent = `Información de ${file.name} lista para revisar.`;
    } catch {
      this.excelPreview.textContent = 'No se pudo leer este archivo Excel.';
      this.statusMessage.textContent = 'Error al leer el archivo Excel.';
    }
  }

  // Envío simulado
  private initSubmit(): void {
    this.btnUpload.addEventListener('click', () => {
      if (!this.inputUser.value || !this.inputPass.value) {
        alert('Ingrese las credenciales de acceso.');
        return;
      }

      if (!this.state.file) {
        alert('Por favor selecciona o arrastra un archivo válido.');
        return;
      }

      this.state.isUploading = true;
      this.btnUpload.disabled = true;
      this.btnUpload.textContent = 'Procesando...';
      this.statusMessage.textContent = 'Procesando archivo...';

      setTimeout(() => {
        alert(`Éxito: El archivo "${this.state.file?.name}" ha sido subido correctamente.`);
        this.statusMessage.textContent = 'Proceso completado con éxito.';
        
        // Reiniciar estado
        this.state.file = null;
        this.state.isUploading = false;
        this.fileInput.value = '';
        this.dropzoneText.textContent = 'Arrastra y suelta tu archivo de nómina aquí (.xls, .xlsx)';
        this.excelPreview.replaceChildren();
        this.btnUpload.disabled = false;
        this.btnUpload.textContent = 'Subir Archivo Manualmente';
      }, 2000);
    });
  }
}

// Inicializar Aplicación
document.addEventListener('DOMContentLoaded', () => {
  new AppUI();
});