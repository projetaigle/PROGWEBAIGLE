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

import { empty, useLibrary, youtubeId, type Item, type Kind } from '../../../data/mediaLibrary'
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
      {item.youtube ? (
        <b>YouTube</b>
      ) : !source ? (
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
            poster={videos.find((video) => video.src === source)?.poster}
            preload={large || typeof source !== 'string' ? 'metadata' : 'none'}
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
  albums,
  busy,
  storageError,
  close,
  save,
}: {
  item: Item
  albums: string[]
  busy: boolean
  storageError: string
  close: () => void
  save: (value: Item) => void
}) {
  const [draft, setDraft] = useState(item)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const photo = draft.kind === 'Photo'
  const linked = draft.youtube !== undefined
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
    if (linked && !youtubeId(draft.youtube ?? '')) return
    if (!linked && (error || !draft.source)) {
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
              {!photo && (
                <Stack direction="row" sx={{ gap: 1 }}>
                  {['Fichier', 'Lien YouTube'].map((label, i) => (
                    <Button
                      key={label}
                      aria-pressed={linked === !!i}
                      sx={choice(linked === !!i)}
                      onClick={() => {
                        if (linked === !!i) return
                        setDraft({ ...draft, source: '', youtube: i ? '' : undefined })
                        setPending(false)
                        setError('')
                        setSubmitted(false)
                      }}
                    >
                      {label}
                    </Button>
                  ))}
                </Stack>
              )}
              {linked ? (
                <TextField
                  required
                  label="URL YouTube"
                  type="url"
                  value={draft.youtube}
                  placeholder="https://youtu.be/…"
                  onChange={(e) => setDraft({ ...draft, youtube: e.target.value.trim() })}
                  error={submitted && !youtubeId(draft.youtube ?? '')}
                  helperText={
                    submitted && !youtubeId(draft.youtube ?? '')
                      ? 'Saisissez un lien vidéo YouTube HTTPS valide.'
                      : 'Lien de partage, vidéo classique ou Short.'
                  }
                />
              ) : (
                <>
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
                    sx={{
                      bgcolor: pale,
                      p: 1.4,
                      '& summary': { cursor: 'pointer', fontWeight: 600 },
                    }}
                  >
                    <summary>Tester un fichier refusé</summary>
                    <Button
                      onClick={() =>
                        selectFile(new File(['test'], 'test.txt', { type: 'text/plain' }))
                      }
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
                </>
              )}
            </Stack>
            {storageError && <Alert severity="error">{storageError}</Alert>}
            {photo && (
              <Box component="label">
                Album
                <select
                  style={{
                    display: 'block',
                    width: '100%',
                    padding: 12,
                    marginTop: 8,
                    border: '1px solid #cad6df',
                    color: navy,
                  }}
                  value={draft.album}
                  onChange={(e) => setDraft({ ...draft, album: e.target.value })}
                >
                  <option value="">Sans album</option>
                  {albums.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </Box>
            )}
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
          <Button disabled={pending || busy} type="submit" sx={primary}>
            <span aria-hidden>✓&ensp;</span>Enregistrer
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default function Media() {
  const { items, albums, error, busy, commit } = useLibrary()
  const [manage, setManage] = useState(false)
  const [album, setAlbum] = useState('')
  const [name, setName] = useState('')
  const [removing, setRemoving] = useState(false)
  const clean = name.trim()
  const duplicate = ['Tout', 'Sans album', ...albums.filter((a) => a !== album)].some(
    (a) => a.toLowerCase() === clean.toLowerCase(),
  )
  async function updateAlbum() {
    const replacement = removing ? '' : clean
    if (!removing && (!clean || duplicate)) return
    const next = album
      ? albums.map((a) => (a === album ? replacement : a)).filter(Boolean)
      : [...albums, clean]
    const rows = album
      ? items.map((row) => (row.album === album ? { ...row, album: replacement } : row))
      : items
    if (await commit({ albums: next, items: rows })) {
      setNotice(removing ? 'Album supprimé' : album ? 'Album renommé' : 'Album créé')
      setAlbum('')
      setName('')
      setRemoving(false)
      setManage(false)
    }
  }
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Tous les médias')
  const [editing, setEditing] = useState<Item | null>(null)
  const [notice, setNotice] = useState('')
  const visible = items.filter(
    (item) =>
      (filter === 'Tous les médias' || filter === item.kind + 's') &&
      item.title.toLowerCase().includes(query.trim().toLowerCase()),
  )
  async function save(item: Item) {
    const rows = item.id
      ? items.map((row) => (row.id === item.id ? item : row))
      : [{ ...item, id: items.length + 1 }, ...items]
    if (!(await commit({ items: rows, albums }))) return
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
            Les médias enregistrés apparaissent dans la galerie de ce navigateur après rechargement.
          </Box>
        </Box>
        <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
          <Button
            sx={{ bgcolor: pale }}
            disabled={busy}
            onClick={() => {
              setManage(true)
              setAlbum('')
              setName('')
              setRemoving(false)
              setNotice('')
            }}
          >
            Gérer les albums
          </Button>
          <Button
            disabled={busy}
            sx={{ ...primary, boxShadow: 2, px: 3 }}
            onClick={() => {
              setNotice('')
              setEditing(empty)
            }}
          >
            <span aria-hidden>＋&ensp;</span>Ajouter un média
          </Button>
        </Stack>
      </Stack>
      {manage && (
        <Dialog
          open
          fullWidth
          maxWidth="xs"
          onClose={() => setManage(false)}
          slotProps={{ paper: { sx: styles } }}
        >
          <DialogTitle>Gérer les albums</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2}>
              {error && <Alert severity="error">{error}</Alert>}
              {removing ? (
                <Alert severity="warning">
                  Supprimer « {album} » ? Les photos resteront dans la galerie, sans album.
                </Alert>
              ) : (
                <>
                  <Box component="label">
                    Album à modifier
                    <select
                      style={{
                        width: '100%',
                        padding: 12,
                        marginTop: 8,
                        border: '1px solid #cad6df',
                        color: navy,
                      }}
                      value={album}
                      onChange={(e) => {
                        setAlbum(e.target.value)
                        setName(e.target.value)
                      }}
                    >
                      <option value="">Nouvel album</option>
                      {albums.map((a) => (
                        <option key={a}>{a}</option>
                      ))}
                    </select>
                  </Box>
                  <TextField
                    label="Nom de l’album"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    error={duplicate}
                    helperText={duplicate ? 'Ce nom est déjà utilisé ou réservé.' : ''}
                    slotProps={{ htmlInput: { maxLength: 60 } }}
                  />
                  {album && (
                    <Button color="error" onClick={() => setRemoving(true)}>
                      Supprimer l’album
                    </Button>
                  )}
                </>
              )}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => (removing ? setRemoving(false) : setManage(false))}>
              Annuler
            </Button>
            <Button
              disabled={busy || (!removing && (!clean || duplicate || clean === album))}
              sx={primary}
              onClick={updateAlbum}
            >
              {removing ? 'Confirmer la suppression' : album ? 'Renommer' : 'Créer l’album'}
            </Button>
          </DialogActions>
        </Dialog>
      )}
      {error && !editing && !manage && <Alert severity="error">{error}</Alert>}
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
              {item.album && <small>Album : {item.album}</small>}
              {item.youtube && <small>{item.youtube}</small>}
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
              disabled={busy}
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
      {editing && (
        <Editor
          albums={albums}
          busy={busy}
          storageError={error}
          item={editing}
          close={() => setEditing(null)}
          save={save}
        />
      )}
    </Box>
  )
}
