export const photos = [
  {
    src: '/images/galerie/cercle-equipe.jpeg',
    categorie: 'Vie du club',
    alt: 'Joueuses en blanc réunies en cercle',
    titre: 'La force du collectif.',
  },
  {
    src: '/images/galerie/course-match.jpeg',
    categorie: 'Matchs',
    alt: 'Trois joueuses courent sur la pelouse',
    titre: 'Une accélération vers la victoire.',
  },
  {
    src: '/images/galerie/echauffement.jpeg',
    categorie: 'Entraînements',
    alt: 'Le groupe court derrière un ballon',
    titre: 'Ensemble à l’échauffement.',
  },
  {
    src: '/images/galerie/tunnel.png',
    categorie: 'Vie du club',
    alt: 'Tunnel du stade donnant sur la pelouse',
    titre: 'Dans les coulisses du stade.',
  },
  {
    src: '/images/galerie/ballon.png',
    categorie: 'Entraînements',
    alt: 'Ballon bleu et blanc sur le gazon',
    titre: 'Chaque geste compte, chaque séance nous rapproche.',
  },
  {
    src: '/images/galerie/solidarite.jpeg',
    categorie: 'Matchs',
    alt: 'Coéquipières autour d’une joueuse allongée sur le terrain',
    titre: 'Solidaires jusqu’au coup de sifflet final.',
  },
  {
    src: '/images/galerie/frappe.jpeg',
    categorie: 'Entraînements',
    alt: 'Joueuse en rouge frappant le ballon',
    titre: 'Travailler la précision du tir.',
  },
  {
    src: '/images/galerie/celebration.jpeg',
    categorie: 'Matchs',
    alt: 'Deux joueuses célèbrent une action devant les tribunes',
    titre: 'La joie sur le terrain.',
  },
  {
    src: '/images/galerie/portrait-equipe.jpg',
    categorie: 'Vie du club',
    alt: 'Quatre joueuses se tiennent par les épaules',
    titre: 'Des liens au-delà du terrain.',
  },
  {
    src: '/images/galerie/joie-equipe.jpeg',
    categorie: 'Matchs',
    alt: 'Joueuses réunies autour d’une coéquipière',
    titre: 'Un moment de partage.',
  },
  {
    src: '/images/galerie/joueuses-ballon.jpg',
    categorie: 'Vie du club',
    alt: 'Trois joueuses souriantes avec un ballon',
    titre: 'Le plaisir de jouer ensemble.',
  },
  {
    src: '/images/galerie/salut-tribunes.jpeg',
    categorie: 'Matchs',
    alt: 'Joueuses saluant les tribunes',
    titre: 'Merci au public !',
  },
  {
    src: '/images/galerie/victoire.jpeg',
    categorie: 'Matchs',
    alt: 'Joueuses levant les bras en groupe',
    titre: 'Un succès collectif.',
  },
  {
    src: '/images/galerie/supportrices.jpg',
    categorie: 'Vie du club',
    alt: 'Trois supportrices devant un canapé avec un ballon',
    titre: 'Le match entre amies.',
  },
  {
    src: '/images/galerie/course-tribunes.jpeg',
    categorie: 'Matchs',
    alt: 'Joueuses courant devant les supporters',
    titre: 'La fête devant les tribunes.',
  },
]
// Durations are rounded to the nearest second.
export const videos = [
  {
    src: '/images/galerie/9501830-uhd_4096_2160_24fps.mp4',
    titre: 'Exercices devant le but',
    categorie: 'Entraînement',
    duree: '00:17',
  },
  {
    src: '/images/galerie/9502504-uhd_4096_2160_24fps.mp4',
    titre: 'Face à la gardienne',
    categorie: 'Entraînement',
    duree: '00:10',
  },
  {
    src: '/images/galerie/9502520-uhd_4096_2160_24fps.mp4',
    titre: 'Une pause entre coéquipières',
    categorie: 'Vie du club',
    duree: '00:14',
  },
  {
    src: '/images/galerie/9502522-uhd_4096_2160_24fps.mp4',
    titre: 'Dans les buts à l’entraînement',
    categorie: 'Entraînement',
    duree: '00:14',
  },
]
export type Media = (typeof photos)[number] | (typeof videos)[number]
