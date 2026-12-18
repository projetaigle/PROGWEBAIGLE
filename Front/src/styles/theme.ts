import { createTheme } from '@mui/material'

// Charte graphique des Aiglonnes appliquée aux composants MUI
// (mêmes valeurs que les variables CSS de global.css).
export const theme = createTheme({
  palette: {
    primary: { main: '#0B2A4A' }, // bleu marine : bandeaux et navigation
    secondary: { main: '#D4A64A', contrastText: '#0B2A4A' }, // or : boutons et accents
    background: { default: '#FFFFFF' },
  },
  typography: {
    fontFamily: '"Montserrat", sans-serif', // textes
    h1: { fontFamily: '"Poppins", sans-serif' }, // titres
    h2: { fontFamily: '"Poppins", sans-serif' },
    h3: { fontFamily: '"Poppins", sans-serif' },
    h4: { fontFamily: '"Poppins", sans-serif' },
    h5: { fontFamily: '"Poppins", sans-serif' },
    h6: { fontFamily: '"Poppins", sans-serif' },
  },
})
