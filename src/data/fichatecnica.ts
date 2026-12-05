import type { FichaTecnica } from '../interfaces/fichatecnica.interface'

export const fichasTecnicas: Record<string, FichaTecnica> = {
  dbd: {
    plataformas: ['PC', 'PlayStation', 'Xbox', 'Nintendo Switch'],
    idiomas: ['Inglés', 'Español', 'Francés', 'Alemán', 'Portugués (Brasil)', 'Ruso'],
    requisitos: {
      minimos: { so: 'Windows 10 (64 bits)', procesador: 'Intel Core i3-4170', memoria: '8 GB', grafica: 'NVIDIA GTX 460', almacenamiento: '70 GB' },
      recomendados: { so: 'Windows 10 (64 bits)', procesador: 'Intel Core i5-6400', memoria: '8 GB', grafica: 'NVIDIA GTX 1060', almacenamiento: '70 GB' },
    },
  },
  halloween: {
    plataformas: ['PC', 'PlayStation', 'Xbox'],
    idiomas: ['Inglés', 'Español', 'Francés', 'Italiano', 'Alemán'],
    requisitos: {
      minimos: { so: 'Windows 10 (64 bits)', procesador: 'Intel Core i5-3470', memoria: '8 GB', grafica: 'NVIDIA GTX 660', almacenamiento: '35 GB' },
      recomendados: { so: 'Windows 10 (64 bits)', procesador: 'Intel Core i7-4770', memoria: '16 GB', grafica: 'NVIDIA GTX 970', almacenamiento: '35 GB' },
    },
  },
  phasmo: {
    plataformas: ['PC', 'PlayStation', 'Xbox'],
    idiomas: ['Inglés', 'Español', 'Francés', 'Alemán', 'Japonés', 'Coreano'],
    requisitos: {
      minimos: { so: 'Windows 10 (64 bits)', procesador: 'Intel Core i5-4590', memoria: '8 GB', grafica: 'NVIDIA GTX 970', almacenamiento: '21 GB' },
      recomendados: { so: 'Windows 10 (64 bits)', procesador: 'Intel Core i7-4770', memoria: '16 GB', grafica: 'NVIDIA GTX 1070', almacenamiento: '21 GB' },
    },
  },
  re: {
    plataformas: ['PC', 'PlayStation 5', 'Xbox Series X|S'],
    idiomas: ['Inglés', 'Español', 'Francés', 'Italiano', 'Alemán', 'Japonés', 'Portugués (Brasil)'],
    requisitos: {
      minimos: { so: 'Windows 10 (64 bits)', procesador: 'AMD Ryzen 3 1200', memoria: '8 GB', grafica: 'NVIDIA GTX 1050 Ti', almacenamiento: '60 GB' },
      recomendados: { so: 'Windows 11 (64 bits)', procesador: 'AMD Ryzen 5 3600', memoria: '16 GB', grafica: 'NVIDIA RTX 2060', almacenamiento: '60 GB (SSD)' },
    },
  },
  sub2: {
    plataformas: ['PC', 'Xbox Series X|S'],
    idiomas: ['Inglés', 'Español', 'Francés', 'Alemán', 'Japonés', 'Chino simplificado'],
    requisitos: {
      minimos: { so: 'Windows 10 (64 bits)', procesador: 'Intel Core i5-8400', memoria: '16 GB', grafica: 'NVIDIA GTX 1060', almacenamiento: '25 GB' },
      recomendados: { so: 'Windows 11 (64 bits)', procesador: 'Intel Core i7-9700', memoria: '16 GB', grafica: 'NVIDIA RTX 2070', almacenamiento: '25 GB (SSD)' },
    },
  },
  backrooms: {
    plataformas: ['PC', 'PlayStation', 'Xbox'],
    idiomas: ['Inglés', 'Español', 'Portugués (Brasil)', 'Ruso'],
    requisitos: {
      minimos: { so: 'Windows 10 (64 bits)', procesador: 'Intel Core i5-3330', memoria: '4 GB', grafica: 'NVIDIA GTX 650', almacenamiento: '5 GB' },
      recomendados: { so: 'Windows 10 (64 bits)', procesador: 'Intel Core i5-6500', memoria: '8 GB', grafica: 'NVIDIA GTX 960', almacenamiento: '5 GB' },
    },
  },
  'persona-3-reload': {
    plataformas: ['PC', 'PlayStation 4', 'PlayStation 5', 'Xbox'],
    idiomas: ['Inglés', 'Español', 'Japonés', 'Francés', 'Italiano', 'Alemán', 'Coreano'],
    requisitos: {
      minimos: { so: 'Windows 10 (64 bits)', procesador: 'Intel Core i5-2400', memoria: '8 GB', grafica: 'NVIDIA GTX 650 Ti', almacenamiento: '45 GB' },
      recomendados: { so: 'Windows 10 (64 bits)', procesador: 'Intel Core i7-3770', memoria: '16 GB', grafica: 'NVIDIA GTX 960', almacenamiento: '45 GB (SSD)' },
    },
  },
  'persona-4-golden': {
    plataformas: ['PC', 'PlayStation 4', 'Nintendo Switch', 'Xbox'],
    idiomas: ['Inglés', 'Español', 'Japonés', 'Francés', 'Italiano', 'Alemán'],
    requisitos: {
      minimos: { so: 'Windows 10 (64 bits)', procesador: 'Intel Core i3-2100', memoria: '4 GB', grafica: 'NVIDIA GTX 650', almacenamiento: '12 GB' },
      recomendados: { so: 'Windows 10 (64 bits)', procesador: 'Intel Core i5-3470', memoria: '8 GB', grafica: 'NVIDIA GTX 750 Ti', almacenamiento: '12 GB' },
    },
  },
  'persona-5-royal': {
    plataformas: ['PC', 'PlayStation 4', 'PlayStation 5', 'Nintendo Switch', 'Xbox'],
    idiomas: ['Inglés', 'Español', 'Japonés', 'Francés', 'Italiano', 'Alemán', 'Coreano', 'Chino simplificado'],
    requisitos: {
      minimos: { so: 'Windows 10 (64 bits)', procesador: 'Intel Core i5-2400', memoria: '8 GB', grafica: 'NVIDIA GTX 650 Ti', almacenamiento: '40 GB' },
      recomendados: { so: 'Windows 10 (64 bits)', procesador: 'Intel Core i7-4790', memoria: '16 GB', grafica: 'NVIDIA GTX 970', almacenamiento: '40 GB (SSD)' },
    },
  },
  'persona-4-revival': {
    plataformas: ['PC', 'PlayStation 5', 'Xbox Series X|S'],
    idiomas: ['Inglés', 'Español', 'Japonés', 'Francés', 'Italiano', 'Alemán', 'Coreano'],
    requisitos: {
      minimos: { so: 'Windows 10 (64 bits)', procesador: 'Intel Core i5-8400', memoria: '16 GB', grafica: 'NVIDIA GTX 1060', almacenamiento: '50 GB' },
      recomendados: { so: 'Windows 11 (64 bits)', procesador: 'Intel Core i7-10700', memoria: '16 GB', grafica: 'NVIDIA RTX 2060', almacenamiento: '50 GB (SSD)' },
    },
  },
  'zelda-botw': {
    plataformas: ['Nintendo Switch', 'Wii U'],
    idiomas: ['Inglés', 'Español', 'Japonés', 'Francés', 'Alemán', 'Italiano', 'Ruso'],
  },
  'wind-waker': {
    plataformas: ['Nintendo GameCube', 'Wii U'],
    idiomas: ['Inglés', 'Español', 'Japonés', 'Francés', 'Alemán'],
  },
  'ocarina-of-time': {
    plataformas: ['Nintendo 64', 'Nintendo 3DS'],
    idiomas: ['Inglés', 'Español', 'Japonés', 'Francés', 'Alemán'],
  },
  'ocarina-of-time-remake': {
    plataformas: ['Nintendo Switch'],
    idiomas: ['Inglés', 'Español', 'Japonés', 'Francés', 'Alemán', 'Italiano'],
  },
}

// Busca la ficha técnica con el id del juego (si no tiene, devuelve undefined)
export const getFichaById = (id: string): FichaTecnica | undefined => {
  return fichasTecnicas[id]
}