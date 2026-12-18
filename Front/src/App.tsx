import { Route, Routes } from 'react-router'
import { Container, Typography } from '@mui/material'

// Espace rédactrice (Nour)
import EditorLayout from './pages/dashboard/editor/EditorLayout'
import EditorHome from './pages/dashboard/editor/EditorHome'
import MyArticles from './pages/dashboard/editor/MyArticles'
import ArticleEditor from './pages/dashboard/editor/ArticleEditor'
import ArticlePreview from './pages/dashboard/editor/ArticlePreview'
// Espace joueuse (Nour)
import PlayerLayout from './pages/dashboard/player/PlayerLayout'
import PlayerHome from './pages/dashboard/player/PlayerHome'
import MyConvocations from './pages/dashboard/player/MyConvocations'
import ConvocationDetail from './pages/dashboard/player/ConvocationDetail'

export default function App() {
  return (
    <Routes>
      {/* Espace rédactrice : menu latéral + en-tête (maquette Figma) */}
      <Route element={<EditorLayout />}>
        <Route path="/redactrice" element={<EditorHome />} />
        <Route path="/redactrice/articles" element={<MyArticles />} />
        <Route path="/redactrice/articles/nouveau" element={<ArticleEditor />} />
        <Route path="/redactrice/articles/:id/modifier" element={<ArticleEditor />} />
        <Route path="/redactrice/articles/:id/apercu" element={<ArticlePreview />} />
      </Route>

      {/* Espace joueuse : même cadre que la rédactrice (maquette Figma) */}
      <Route element={<PlayerLayout />}>
        <Route path="/joueuse" element={<PlayerHome />} />
        <Route path="/joueuse/convocations" element={<MyConvocations />} />
        <Route path="/joueuse/convocations/:id" element={<ConvocationDetail />} />
        {/* TEMPORAIRE : en attendant la page Profil commune */}
        <Route
          path="/joueuse/profil"
          element={<p className="empty">La page profil arrive bientôt.</p>}
        />
      </Route>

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
