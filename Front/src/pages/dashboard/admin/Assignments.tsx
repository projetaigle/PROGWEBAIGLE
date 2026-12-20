import { useState } from 'react'
import { Link } from 'react-router'
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  SvgIcon,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  Typography,
} from '@mui/material'

// Demo accounts from the prototype, pending the teams and accounts API.
const teams = ['Seniors R1', 'U18 Féminines', 'U15 Féminines', 'U13 Féminines']
const coaches = ['Nadia Bensaïd', 'Laura Petit', 'Manon Rey', 'Sonia Diallo']
type Player = { id: number; name: string; position: string; team: string | null }
const initialPlayers: Player[] = [
  { id: 1, name: 'Léa Martin', position: 'Attaquante', team: teams[0] },
  { id: 2, name: 'Inès Roux', position: 'Milieu', team: teams[0] },
  { id: 3, name: 'Sarah Benali', position: 'Gardienne', team: teams[1] },
  { id: 4, name: 'Emma Dubois', position: 'Milieu', team: teams[1] },
  { id: 5, name: 'Jade Morel', position: 'Défenseure', team: teams[0] },
  { id: 6, name: 'Mila Laurent', position: 'Attaquante', team: null },
]

const navy = '#0c2b46'
const gold = '#cfa84e'
const cream = '#fbf5e6'
const muted = '#53677b'
const border = '1px solid #dfe7ed'
const panel = { bgcolor: 'white', border }
const primary = {
  bgcolor: gold,
  color: navy,
  px: 2.5,
  minHeight: 44,
  boxShadow: '0 8px 20px #cfa84e26',
  '&:hover': { bgcolor: '#bd963e' },
  '&:disabled': { bgcolor: '#e8edf2', color: muted, boxShadow: 'none' },
}
const styles = {
  color: navy,
  fontFamily: 'Montserrat, Arial, sans-serif',
  fontSize: 14,
  '& .MuiButton-root, & .MuiTab-root': {
    textTransform: 'none',
    fontFamily: 'inherit',
    fontWeight: 700,
  },
  '& select': {
    display: 'block',
    mt: 1,
    width: '100%',
    height: 46,
    px: 1.5,
    border,
    bgcolor: 'white',
    borderRadius: 1,
    color: navy,
    font: 'inherit',
    '&:focus': { outline: '2px solid ' + gold },
  },
  '& .MuiTableCell-root': {
    borderBottom: border,
    color: muted,
    fontFamily: 'inherit',
    py: 1.5,
    px: { xs: 1, sm: 3 },
  },
}

function Choice({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: string[]
  onChange: (value: string) => void
}) {
  return (
    <Box component="label" sx={{ display: 'block', fontWeight: 600, width: '100%', maxWidth: 320 }}>
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </Box>
  )
}

export default function Assignments() {
  const [tab, setTab] = useState(0)
  const [team, setTeam] = useState(teams[0])
  const [players, setPlayers] = useState(initialPlayers)
  const [dialog, setDialog] = useState<'add' | 'remove' | null>(null)
  const [playerId, setPlayerId] = useState('')
  const [coach, setCoach] = useState(coaches[0])
  const [saved, setSaved] = useState<Record<string, string[]>>(() =>
    Object.fromEntries(coaches.map((name, index) => [name, [teams[index]]])),
  )
  const [draft, setDraft] = useState(saved[coach])
  const [message, setMessage] = useState('')

  // Both the roster and the picker read the same membership, including removals.
  const roster = players.filter((player) => player.team === team)
  const selected = players.find((player) => String(player.id) === playerId)
  const adding = dialog === 'add'
  const canConfirm = selected && (adding ? selected.team === null : selected.team === team)

  function confirmPlayer() {
    // Never transfer a player implicitly, even if the dialog is submitted again.
    if (!dialog || !selected || !canConfirm) return
    setPlayers(
      players.map((player) =>
        player.id === selected.id ? { ...player, team: adding ? team : null } : player,
      ),
    )
    setMessage(adding ? 'Joueuse ajoutée à l’équipe' : 'Joueuse retirée de l’équipe')
    setDialog(null)
  }

  // Discard unsaved edits when switching accounts. The summary only reads saved teams.
  function selectCoach(name: string) {
    setCoach(name)
    setDraft(saved[name])
    setMessage('')
  }

  return (
    <Box
      sx={{
        ...styles,
        bgcolor: '#f4f6f8',
        minHeight: '100%',
        px: { xs: 2, md: 4.5 },
        py: { xs: 3, md: 6 },
      }}
    >
      <Box
        component={Link}
        to="/admin/equipes"
        sx={{ color: navy, textDecoration: 'none', fontWeight: 600 }}
      >
        ← Gestion des équipes
      </Box>
      <Box
        sx={{ mt: 4, mb: 1.5, fontSize: 10, fontWeight: 800, letterSpacing: 2, color: '#795914' }}
      >
        ADMINISTRATION · ÉQUIPES
      </Box>
      <Typography
        component="h1"
        sx={{
          fontFamily: 'Poppins, Arial, sans-serif',
          fontSize: { xs: 24, md: 32 },
          fontWeight: 800,
        }}
      >
        GESTION DES AFFECTATIONS
      </Typography>
      <Box sx={{ color: muted, mt: 0.5 }}>
        Gérez les effectifs des équipes et les responsabilités des éducateurs.
      </Box>
      <Tabs
        value={tab}
        onChange={(_, value: number) => {
          setTab(value)
          selectCoach(coach)
        }}
        aria-label="Gestion des affectations"
        sx={{
          mt: 3.5,
          mb: 2.5,
          borderBottom: border,
          '& .MuiTabs-indicator': { bgcolor: gold },
          '& .MuiTab-root': { color: muted, px: 2.5, minHeight: 48 },
          '& .Mui-selected': { color: navy, bgcolor: cream },
        }}
      >
        <Tab
          label="Joueuses"
          iconPosition="start"
          icon={
            <SvgIcon sx={{ fontSize: 18 }}>
              <g fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="9" cy="7" r="4" />
                <path d="M2 21v-2q0-5 7-5t7 5v2M16 3q7 4 0 8m2 4q4 1 4 6" />
              </g>
            </SvgIcon>
          }
        />
        <Tab
          label="Éducateurs"
          iconPosition="start"
          icon={
            <SvgIcon sx={{ fontSize: 18 }}>
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                d="M3 10 12 2l9 8v11H3zM9 21v-7h6v7"
              />
            </SvgIcon>
          }
        />
      </Tabs>
      {message && (
        <Alert icon={false} severity="success" sx={{ mb: 2 }}>
          ✓ {message}
        </Alert>
      )}
      {tab === 0 ? (
        <Box sx={panel}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            sx={{ p: 3, gap: 2, alignItems: { sm: 'end' }, justifyContent: 'space-between' }}
          >
            <Choice
              label="Équipe"
              value={team}
              options={teams}
              onChange={(value) => {
                setTeam(value)
                setMessage('')
              }}
            />
            <Button
              sx={primary}
              startIcon={<span>＋</span>}
              onClick={() => {
                setPlayerId('')
                setDialog('add')
              }}
            >
              Ajouter à l’équipe
            </Button>
          </Stack>
          <Stack
            direction="row"
            sx={{
              justifyContent: 'space-between',
              alignItems: 'center',
              bgcolor: '#eff5f8',
              borderBlock: border,
              px: 3,
              py: 1.5,
              fontWeight: 800,
            }}
          >
            Effectif · {team}
            <Box sx={{ bgcolor: 'white', borderRadius: 5, px: 1.5, py: 0.4, fontSize: 12 }}>
              {roster.length} joueuse{roster.length > 1 ? 's' : ''}
            </Box>
          </Stack>
          <Table aria-label={'Effectif ' + team}>
            <TableHead>
              <TableRow>
                <TableCell>Joueuse</TableCell>
                <TableCell>Poste</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {roster.map((player) => (
                <TableRow key={player.id}>
                  <TableCell>
                    <Stack
                      direction="row"
                      sx={{ alignItems: 'center', gap: 1.5, fontWeight: 700, color: navy }}
                    >
                      <Box
                        aria-hidden
                        sx={{
                          display: { xs: 'none', sm: 'grid' },
                          placeItems: 'center',
                          width: 36,
                          height: 36,
                          bgcolor: '#eff5f8',
                          fontSize: 12,
                          borderRadius: 1,
                        }}
                      >
                        {player.name
                          .split(' ')
                          .map((part) => part[0])
                          .join('')}
                      </Box>
                      {player.name}
                    </Stack>
                  </TableCell>
                  <TableCell>{player.position}</TableCell>
                  <TableCell align="right">
                    <Button
                      sx={{ color: '#a22641' }}
                      onClick={() => {
                        setPlayerId(String(player.id))
                        setDialog('remove')
                      }}
                    >
                      Retirer de l’équipe
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!roster.length && (
                <TableRow>
                  <TableCell colSpan={3}>Aucune joueuse dans cette équipe.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Box>
      ) : (
        <Stack spacing={2}>
          <Box sx={{ ...panel, p: 3 }}>
            <Choice label="Éducateur" options={coaches} value={coach} onChange={selectCoach} />
            <Box sx={{ mt: 2.5, fontSize: 16, fontWeight: 800 }}>Équipes à attribuer</Box>
            <Box sx={{ color: muted, my: 1 }}>
              Un même éducateur peut encadrer plusieurs équipes.
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: { sm: '1fr 1fr' }, gap: 1, mb: 2.5 }}>
              {teams.map((name) => {
                const checked = draft.includes(name)
                return (
                  <Stack
                    key={name}
                    component="label"
                    direction="row"
                    sx={{
                      alignItems: 'center',
                      minHeight: 48,
                      fontWeight: 600,
                      border,
                      borderRadius: 1,
                      cursor: 'pointer',
                      ...(checked && { borderColor: gold, bgcolor: cream }),
                    }}
                  >
                    <Checkbox
                      checked={checked}
                      sx={{ '&.Mui-checked': { color: navy } }}
                      onChange={(_, enabled) => {
                        setMessage('')
                        setDraft(enabled ? [...draft, name] : draft.filter((item) => item !== name))
                      }}
                    />
                    {name}
                  </Stack>
                )
              })}
            </Box>
            <Button
              sx={primary}
              startIcon={<span>✓</span>}
              onClick={() => {
                setSaved({ ...saved, [coach]: draft })
                setMessage('Affectations enregistrées')
              }}
            >
              Enregistrer les affectations
            </Button>
          </Box>
          <Box sx={panel}>
            <Box sx={{ bgcolor: '#f3f7fa', px: 3, py: 2 }}>
              <strong>Équipes attribuées</strong>
              <Box sx={{ color: muted, mt: 0.5 }}>{coach}</Box>
            </Box>
            {saved[coach].map((name) => (
              <Box key={name} sx={{ borderTop: border, px: 3, py: 1.5, fontWeight: 600 }}>
                <Box
                  component="span"
                  sx={{ display: 'inline-block', bgcolor: cream, p: 1, mr: 1.5 }}
                >
                  ✓
                </Box>
                {name}
              </Box>
            ))}
            {!saved[coach].length && <Box sx={{ p: 2 }}>Aucune équipe attribuée.</Box>}
          </Box>
        </Stack>
      )}
      <Dialog
        open={!!dialog}
        onClose={() => setDialog(null)}
        fullWidth
        slotProps={{
          paper: { sx: { ...styles, maxWidth: 512 } },
          backdrop: { sx: { bgcolor: 'rgba(12,43,70,.74)' } },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontWeight: 800,
          }}
        >
          {adding ? 'Ajouter à l’équipe' : 'Retirer de l’équipe'}
          <IconButton aria-label="Fermer" onClick={() => setDialog(null)}>
            ×
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 3, color: muted }}>
          {adding ? (
            <>
              Sélectionnez une joueuse existante pour l’affecter à l’équipe <strong>{team}</strong>.
              <Box component="label" sx={{ display: 'block', color: navy, fontWeight: 600, mt: 2 }}>
                Joueuse
                <select value={playerId} onChange={(event) => setPlayerId(event.target.value)}>
                  <option value="">Choisir une joueuse</option>
                  {players.map((player) => (
                    <option key={player.id} value={player.id}>
                      {player.name} — {player.team ?? 'Sans équipe'}
                    </option>
                  ))}
                </select>
              </Box>
              {selected && (
                <Box sx={{ mt: 2, p: 1.5, bgcolor: '#f3f7fa' }}>
                  Équipe actuelle : <strong>{selected.team ?? 'Sans équipe'}</strong>
                </Box>
              )}
              {selected?.team && (
                <Alert severity="error" icon={false} sx={{ mt: 2 }}>
                  {selected.name} fait déjà partie de l’équipe {selected.team}.
                </Alert>
              )}
            </>
          ) : (
            <>
              Voulez-vous retirer <strong>{selected?.name}</strong> de l’équipe{' '}
              <strong>{team}</strong> ?
            </>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            sx={{ bgcolor: '#edf2f5', color: navy, minHeight: 44 }}
            onClick={() => setDialog(null)}
          >
            Annuler
          </Button>
          <Button disabled={!canConfirm} onClick={confirmPlayer} sx={primary}>
            {adding ? 'Confirmer l’affectation' : 'Confirmer le retrait'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
