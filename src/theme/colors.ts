export const colors = {

  marca: '#f94a27',
  marcaOsc: '#d83a19',
  marcaViva: '#ff6b45',
  marcaSuave: '#ffece6',
  marcaTenue: '#fff5f1',

  verde: '#4d6d48',
  verdeOsc: '#3d5730',
  bosque: '#34502a',

  dorado: '#c08a2d',
  amarillo: '#e9b949',
  tierra: '#6b372c',

  teal: '#3d7e92',
  cielo: '#7bacca',

  fondo: '#faf7f4',
  fondoOsc: '#f1ebe6',
  blanco: '#ffffff',
  negro: '#1d140f',

  texto: '#2a1d16',
  textoSuave: '#6b5d54',
  textoTenue: '#9c8f86',

  borde: '#ece3dc',
  bordeSuave: '#f3ece6',
  exito: '#2f9e54',
  exitoSuave: '#e4f6ea',
  advertencia: '#c08a2d',
  advertenciaSuave: '#fbf1dc',
  error: '#c0392b',
  errorSuave: '#fbe6e3',
  info: '#2f6f8f',
  infoSuave: '#e4f0f6',

  velo: 'rgba(29,20,15,0.45)',
  veloFuerte: 'rgba(29,20,15,0.72)',
} as const;

export type ColorToken = keyof typeof colors;
