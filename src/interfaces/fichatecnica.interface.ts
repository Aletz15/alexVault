// Requisitos de PC de un juego 
export interface Requisitos {
  so: string
  procesador: string
  memoria: string
  grafica: string
  almacenamiento: string
}

// ficha tecnica juego, requisitos? porque consolas no tienen
export interface FichaTecnica {
  plataformas: string[]
  idiomas: string[]
  requisitos?: {
    minimos: Requisitos
    recomendados: Requisitos
  }
}