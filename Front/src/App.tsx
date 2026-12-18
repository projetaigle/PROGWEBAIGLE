import { Route, Routes } from 'react-router'
import { Container, Typography } from '@mui/material'

export default function App() {
  return (
    <Routes>
      <Route
        path="*"
        element={
          <Container sx={{ py: 4 }}>
            <Typography variant="h4" component="h1">
              PROGWEB AIGLE
            </Typography>
          </Container>
        }
      />
    </Routes>
  )
}
