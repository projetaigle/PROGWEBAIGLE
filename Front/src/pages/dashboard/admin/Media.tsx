import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  InputAdornment,
  Radio,
  RadioGroup,
  Stack,
  SvgIcon,
  TextField,
  Typography,
} from '@mui/material'
import { photos, videos } from '../../../data/mockData'

const navy = '#0B2A4A'
const gold = '#D4A84A'
const pale = '#eff5f8'
const border = '1px solid #dfe6eb'
const heading = 'Poppins, sans-serif'
const styles = {
  color: navy,
  fontFamily: 'Montserrat, sans-serif',
  fontSize: 14,
  '& .MuiButton-root, & .MuiInputBase-root, & .MuiFormControlLabel-label': {
    fontFamily: 'inherit',
    fontSize: 'inherit',
    color: navy,
  },
  '& .MuiButton-root': {
    fontWeight: 700,
    textTransform: 'none',
    minHeight: 44,
    borderRadius: '3px',
    px: 1.75,
  },
  '& .MuiButton-root.Mui-focusVisible, & input[type=file]:focus-visible, & summary:focus-visible': {
    outline: '3px solid #1565c0',
    outlineOffset: 2,
  },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#cad6df' },
  '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: '#946b17',
  },
  '& .MuiInputBase-input': { py: 1.45 },
  '& label': { fontWeight: 600 },
  '& small': { fontSize: 13, color: '#536579' },
}
const primary = { bgcolor: gold, '&:hover': { bgcolor: '#e4bb63' } }
const choice = (active: boolean) => ({
  border: active ? '1px solid ' + gold : border,
  bgcolor: active ? '#fcf5e3' : 'white',
  borderRadius: '3px',
})

type Kind = 'Photo' | 'Vidéo'
type Item = {
  id: number
  kind: Kind
  source: string | File
  title: string
  alt: string
  caption: string
  credit: string
}
const empty: Item = {
  id: 0,
  kind: 'Photo',
  source: '',
  title: '',
  alt: '',
  caption: '',
  credit: '',
}
// Use the same files as the public gallery for the three demo rows.
const initial: Item[] = [
  {
    ...empty,
    id: 1,
    source: photos[0].src,
    title: 'Le cercle d’avant-match',
    caption: 'Derniers encouragements avant le coup d’envoi.',
    credit: 'Studio Aiglonnes (fictif)',
    alt: photos[0].alt,
  },
  {
    ...empty,
    id: 2,
    source: photos[2].src,
    title: 'Entraînement des Seniors R1',
    caption: 'Atelier de passes en mouvement.',
    alt: photos[2].alt,
  },
  {
    ...empty,
    id: 3,
    kind: 'Vidéo',
    source: videos[0].src,
    title: 'Dans les coulisses des Aiglonnes',
  },
]
// The API only accepts external videos. These video limits are for local demos.
const rules = {
  Photo: { types: ['image/jpeg', 'image/png', 'image/webp'], formats: 'JPG, PNG, WebP', max: 5 },
  Vidéo: { types: ['video/mp4', 'video/webm'], formats: 'MP4, WebM', max: 50 },
}
function Icon({ name }: { name: Kind | 'search' }) {
  return (
    <SvgIcon
      aria-hidden
      sx={{
        fontSize: '1.2em',
        verticalAlign: 'middle',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
      }}
    >
      {name === 'Photo' ? (
        <path d="M3 4H21V20H3Z M3 17L9 11L13 15L16 12L21 17 M15 8h2v1h-2Z" />
      ) : name === 'Vidéo' ? (
        <path d="M6 3L20 12L6 21Z" />
      ) : (
        <path d="M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15L22 22" />
      )}
    </SvgIcon>
  )
}

function Preview({
  item,
  large = false,
  onInvalid,
  onReady,
}: {
  item: Item
  large?: boolean
  onInvalid?: () => void
  onReady?: () => void
}) {
  const ref = useRef<HTMLImageElement | HTMLVideoElement | null>(null)
  const { source, kind } = item
  // Release the temporary URL when the file changes or the preview closes.
  useEffect(() => {
    const node = ref.current
    if (!node || !source) return
    const url = typeof source === 'string' ? source : URL.createObjectURL(source)
    node.src = url
    return () => {
      if (typeof source !== 'string') URL.revokeObjectURL(url)
    }
  }, [source, kind])
  return (
    <Box
      sx={{
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
        bgcolor: pale,
        width: large ? '100%' : 78,
        aspectRatio: large ? '16/9' : '1.42',
        borderRadius: 1,
        overflow: 'hidden',
        '& img,& video': {
          position: 'absolute',
          width: '100%',
          height: '100%',
          objectFit: large ? 'contain' : 'cover',
        },
      }}
    >
      {!source ? (
        <Stack sx={{ alignItems: 'center', gap: 1 }}>
          <Icon name={kind} />
          {kind === 'Photo' ? 'Aperçu de la photo' : 'Aperçu de la vidéo'}
        </Stack>
      ) : kind === 'Photo' ? (
        <img
          ref={(node) => {
            ref.current = node
          }}
          alt={item.alt}
          onLoad={onReady}
          onError={onInvalid}
        />
      ) : (
        <>
          <video
            ref={(node) => {
              ref.current = node
            }}
            aria-label={item.title || 'Aperçu vidéo'}
            controls={large}
            muted={!large}
            playsInline
            preload="metadata"
            onLoadedMetadata={onReady}
            onError={onInvalid}
          />
          {!large && (
            <Box sx={{ position: 'relative', color: 'white', bgcolor: '#0b2a4a99', px: 0.5 }}>
              <Icon name="Vidéo" />
            </Box>
          )}
        </>
      )}
    </Box>
  )
}

function Editor({
  item,
  close,
  save,
}: {
  item: Item
  close: () => void
  save: (value: Item) => void
}) {
  const [draft, setDraft] = useState(item)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const photo = draft.kind === 'Photo'
  const rule = rules[draft.kind]
  function selectFile(file: File) {
    let message = ''
    if (!rule.types.includes(file.type))
      message = 'Format refusé. Formats acceptés : ' + rule.formats + '.'
    else if (!file.size) message = 'Ce fichier est vide.'
    else if (file.size > rule.max * 1024 * 1024)
      message = 'Fichier trop volumineux. Maximum : ' + rule.max + ' Mo.'
    setPending(!message)
    setError(message)
    setDraft({ ...draft, source: message ? '' : file })
  }
  function submit(event: FormEvent) {
    event.preventDefault()
    if (pending) return
    setSubmitted(true)
    if (error || !draft.source) {
      setError(error || 'Choisissez un fichier.')
      input.current?.focus()
      return
    }
    if (!draft.title.trim() || (photo && !draft.alt.trim())) {
      document.getElementById(!draft.title.trim() ? 'media-title' : 'media-alt')?.focus()
      return
    }
    save({ ...draft, title: draft.title.trim(), alt: photo ? draft.alt.trim() : '' })
  }
  function field(key: 'title' | 'alt' | 'caption' | 'credit', label: string) {
    const required = key === 'title' || key === 'alt'
    const invalid = submitted && required && !draft[key].trim()
    return (
      <Stack sx={{ gap: 0.7 }}>
        <label htmlFor={'media-' + key}>
          {label} <small>({required ? 'obligatoire' : 'facultatif'})</small>
        </label>
        <TextField
          id={'media-' + key}
          required={required}
          value={draft[key]}
          placeholder={
            key === 'alt' ? 'Ex. Trois joueuses s’entraînent sur la pelouse.' : undefined
          }
          onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
          error={invalid}
          helperText={
            invalid
              ? key === 'alt'
                ? 'Décrivez le contenu de cette image'
                : 'Saisissez un titre.'
              : undefined
          }
        />
      </Stack>
    )
  }
  return (
    <Dialog
      open
      onClose={close}
      aria-labelledby="editor-heading"
      slotProps={{
        backdrop: { sx: { bgcolor: 'rgba(11,42,74,.72)' } },
        paper: {
          sx: { ...styles, width: 512, m: { xs: 1, sm: 4 }, maxWidth: '96%', maxHeight: '90dvh' },
        },
      }}
    >
      <form noValidate onSubmit={submit}>
        <DialogTitle
          id="editor-heading"
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: heading,
            fontWeight: 700,
          }}
        >
          {item.id ? 'Modifier un média' : 'Ajouter un média'}
          <Button aria-label="Fermer" onClick={close} sx={{ minWidth: 40 }}>
            <span style={{ fontSize: 24 }}>×</span>
          </Button>
        </DialogTitle>
        <DialogContent dividers>
          <Stack sx={{ gap: 2 }}>
            <Box>
              <b id="media-kind">Type de média</b>
              <RadioGroup
                row
                aria-labelledby="media-kind"
                value={draft.kind}
                sx={{ gap: 1, mt: 1 }}
                onChange={(_, kind) => {
                  setDraft({ ...empty, id: item.id, title: draft.title, kind: kind as Kind })
                  setPending(false)
                  setError('')
                  setSubmitted(false)
                }}
              >
                {(['Photo', 'Vidéo'] as const).map((kind) => (
                  <FormControlLabel
                    key={kind}
                    value={kind}
                    control={
                      <Radio size="small" sx={{ color: navy, '&.Mui-checked': { color: navy } }} />
                    }
                    label={kind}
                    sx={{ ...choice(kind === draft.kind), m: 0, flex: 1 }}
                  />
                ))}
              </RadioGroup>
            </Box>
            <Stack sx={{ gap: 1 }}>
              <label htmlFor="media-file">Choisir un fichier</label>
              <Box
                component="input"
                type="file"
                key={draft.kind}
                ref={input}
                id="media-file"
                aria-describedby="file-rule file-error"
                aria-invalid={!!error}
                accept={rule.types.join(',')}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) selectFile(file)
                }}
                sx={{
                  border,
                  p: 1.5,
                  width: '100%',
                  font: 'inherit',
                  '&::file-selector-button': {
                    border: 0,
                    bgcolor: pale,
                    p: 1,
                    color: navy,
                    font: 'inherit',
                    cursor: 'pointer',
                  },
                }}
              />
              <small id="file-rule">
                {rule.formats} · {rule.max} Mo max. {photo ? '' : '(limite de démonstration)'}
              </small>
              <Button
                sx={{ bgcolor: pale, alignSelf: 'start' }}
                onClick={() => {
                  if (input.current) input.current.value = ''
                  setPending(false)
                  setError('')
                  setDraft({ ...draft, source: photo ? photos[2].src : videos[0].src })
                }}
              >
                Utiliser une {photo ? 'photo' : 'vidéo'} de démo
              </Button>
              <Box
                component="details"
                sx={{ bgcolor: pale, p: 1.4, '& summary': { cursor: 'pointer', fontWeight: 600 } }}
              >
                <summary>Tester un fichier refusé</summary>
                <Button
                  onClick={() => selectFile(new File(['test'], 'test.txt', { type: 'text/plain' }))}
                >
                  Fichier texte (.txt)
                </Button>
              </Box>
              <div id="file-error">{error && <Alert severity="error">{error}</Alert>}</div>
              <Preview
                item={draft}
                large
                onReady={() => setPending(false)}
                onInvalid={() => {
                  setPending(false)
                  setError('Fichier illisible ou endommagé. Choisissez un autre fichier.')
                }}
              />
            </Stack>
            {field('title', 'Titre')}
            {photo && field('alt', 'Texte alternatif')}
            {field('caption', 'Légende')}
            {field('credit', 'Crédit')}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button sx={{ bgcolor: pale }} onClick={close}>
            Annuler
          </Button>
          <Button disabled={pending} type="submit" sx={primary}>
            <span aria-hidden>✓&ensp;</span>Enregistrer
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default function Media() {
  const [items, setItems] = useState(initial)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Tous les médias')
  const [editing, setEditing] = useState<Item | null>(null)
  const [notice, setNotice] = useState('')
  const visible = items.filter(
    (item) =>
      (filter === 'Tous les médias' || filter === item.kind + 's') &&
      item.title.toLowerCase().includes(query.trim().toLowerCase()),
  )
  function save(item: Item) {
    // Keep edits local until the media API is available.
    setItems((rows) =>
      item.id
        ? rows.map((row) => (row.id === item.id ? item : row))
        : [{ ...item, id: rows.length + 1 }, ...rows],
    )
    setQuery('')
    setFilter(item.kind + 's')
    setNotice(item.id ? 'Média modifié' : 'Média ajouté')
    setEditing(null)
  }
  const columns = {
    display: 'grid',
    gridTemplateColumns: { xs: '80px 1fr', md: '80px minmax(0,1fr) 110px 96px' },
    alignItems: 'center',
    gap: 2,
    px: { xs: 1.5, sm: 3 },
    py: 2,
    borderTop: border,
  }
  return (
    <Box
      component="section"
      aria-labelledby="library-title"
      sx={{ ...styles, p: { xs: 1.5, sm: 3, md: 5 }, bgcolor: '#f5f6f8', minHeight: '100%' }}
    >
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'start', md: 'center' },
          gap: 2,
          mb: 1,
        }}
      >
        <Box>
          <Box sx={{ color: '#775418', letterSpacing: 2, fontSize: 11, fontWeight: 700 }}>
            ADMINISTRATION · CONTENUS
          </Box>
          <Typography
            id="library-title"
            component="h1"
            sx={{
              fontFamily: heading,
              fontWeight: 700,
              fontSize: { xs: 25, md: 32 },
              mt: 1,
              textTransform: 'uppercase',
            }}
          >
            Gestion des médias
          </Typography>
          <Box sx={{ color: '#536579' }}>
            Retrouvez les photos et vidéos de démonstration du club.
          </Box>
        </Box>
        <Button
          sx={{ ...primary, boxShadow: 2, px: 3 }}
          onClick={() => {
            setNotice('')
            setEditing(empty)
          }}
        >
          <span aria-hidden>＋&ensp;</span>Ajouter un média
        </Button>
      </Stack>
      {notice && (
        <Alert role="status" severity="success" sx={{ mb: 2 }}>
          {notice}
        </Alert>
      )}
      <Box sx={{ border, bgcolor: 'white' }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          sx={{
            gap: 2,
            justifyContent: 'space-between',
            alignItems: { md: 'end' },
            p: { xs: 1.5, sm: 3 },
          }}
        >
          <Stack sx={{ gap: 1, width: { md: 320 } }}>
            <label htmlFor="media-search">Rechercher par titre</label>
            <TextField
              id="media-search"
              type="search"
              placeholder="Ex. Entraînement"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="search" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Stack>
          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
            {['Tous les médias', 'Photos', 'Vidéos'].map((label) => (
              <Button
                key={label}
                aria-pressed={filter === label}
                onClick={() => setFilter(label)}
                sx={choice(filter === label)}
              >
                {label}
              </Button>
            ))}
          </Stack>
        </Stack>
        <Stack
          direction="row"
          sx={{ justifyContent: 'space-between', px: 3, py: 1.5, bgcolor: pale, borderTop: border }}
        >
          <Typography component="h2" sx={{ fontFamily: heading, fontWeight: 700 }}>
            Bibliothèque
          </Typography>
          <Box
            role="status"
            sx={{
              bgcolor: 'white',
              borderRadius: 5,
              fontWeight: 700,
              px: 1.5,
              py: 0.3,
              fontSize: 12,
            }}
          >
            {visible.length} média{visible.length > 1 ? 's' : ''}
          </Box>
        </Stack>
        <Box
          aria-hidden
          sx={{ ...columns, display: { xs: 'none', md: 'grid' }, fontWeight: 600, py: 1.5 }}
        >
          <span>Miniature</span>
          <span>Titre</span>
          <span>Type</span>
          <span style={{ textAlign: 'right' }}>Action</span>
        </Box>
        {!visible.length && <Box sx={{ p: 3 }}>Aucun média trouvé.</Box>}
        {visible.map((item) => (
          <Box component="article" key={item.id} sx={columns}>
            <Preview item={item} />
            <Stack sx={{ gap: 0.5, overflowWrap: 'anywhere' }}>
              <b>{item.title}</b>
              {item.caption && <small>{item.caption}</small>}
              {item.credit && <small>Crédit : {item.credit}</small>}
              {item.alt && <small>Texte alternatif : {item.alt}</small>}
            </Stack>
            <Box
              sx={{
                justifySelf: 'start',
                borderRadius: 4,
                fontWeight: 600,
                fontSize: 12,
                p: 0.6,
                bgcolor: item.kind === 'Photo' ? '#fcf5e3' : pale,
                color: item.kind === 'Photo' ? '#775418' : navy,
              }}
            >
              <Icon name={item.kind} /> {item.kind}
            </Box>
            <Button
              aria-label={'Modifier ' + item.title}
              sx={{ justifySelf: 'end', bgcolor: pale }}
              onClick={() => {
                setNotice('')
                setEditing(item)
              }}
            >
              Modifier
            </Button>
          </Box>
        ))}
      </Box>
      {editing && <Editor item={editing} close={() => setEditing(null)} save={save} />}
    </Box>
  )
}
