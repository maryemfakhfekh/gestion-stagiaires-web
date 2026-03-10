import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Candidature } from '../../shared/candidature.model';

@Component({
  selector: 'app-candidatures',
  templateUrl: './candidatures.html',
  styleUrls: ['./candidatures.css'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class CandidaturesComponent implements OnInit {
  candidatures: Candidature[] = [];
  candidaturesFiltrees: Candidature[] = [];
  candidatureSelectionnee: Candidature | null = null;

  filtreStatut: string = 'tous';
  filtreOffre: string = 'tous';
  recherche: string = '';
  offresDisponibles: string[] = [];
  isLoading = false;

  ngOnInit(): void {
    this.chargerCandidatures();
  }

  chargerCandidatures(): void {
    this.isLoading = true;
    this.candidatures = this.getMockCandidatures();
    this.offresDisponibles = [...new Set(this.candidatures.map(c => c.offre.titre))];
    this.appliquerFiltres();
    this.isLoading = false;
  }

  appliquerFiltres(): void {
    this.candidaturesFiltrees = this.candidatures.filter(c => {
      const matchStatut = this.filtreStatut === 'tous' || c.statut === this.filtreStatut;
      const matchOffre = this.filtreOffre === 'tous' || c.offre.titre === this.filtreOffre;
      const terme = this.recherche.toLowerCase();
      const matchRecherche =
        !terme ||
        c.candidat.nom.toLowerCase().includes(terme) ||
        c.candidat.prenom.toLowerCase().includes(terme) ||
        c.candidat.email.toLowerCase().includes(terme) ||
        c.offre.titre.toLowerCase().includes(terme);
      return matchStatut && matchOffre && matchRecherche;
    });
  }

  onRecherche(): void { this.appliquerFiltres(); }
  onFiltreChange(): void { this.appliquerFiltres(); }

  voirDetails(candidature: Candidature): void {
    this.candidatureSelectionnee = candidature;
  }

  fermerModal(): void {
    this.candidatureSelectionnee = null;
  }

  changerStatut(id: number, statut: 'acceptee' | 'refusee' | 'en_attente'): void {
    const index = this.candidatures.findIndex(c => c.id === id);
    if (index !== -1) {
      this.candidatures[index].statut = statut;
      if (this.candidatureSelectionnee?.id === id) {
        this.candidatureSelectionnee.statut = statut;
      }
      this.appliquerFiltres();
    }
  }

  getStatutLabel(statut: string): string {
    const labels: Record<string, string> = {
      en_attente: 'En attente',
      acceptee: 'Acceptée',
      refusee: 'Refusée'
    };
    return labels[statut] || statut;
  }

  getStatutClass(statut: string): string {
    const classes: Record<string, string> = {
      en_attente: 'statut-attente',
      acceptee: 'statut-acceptee',
      refusee: 'statut-refusee'
    };
    return classes[statut] || '';
  }

  getInitiales(nom: string, prenom: string): string {
    return `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();
  }

  get totalEnAttente(): number {
    return this.candidatures.filter(c => c.statut === 'en_attente').length;
  }
  get totalAcceptees(): number {
    return this.candidatures.filter(c => c.statut === 'acceptee').length;
  }
  get totalRefusees(): number {
    return this.candidatures.filter(c => c.statut === 'refusee').length;
  }

  getMockCandidatures(): Candidature[] {
    return [
      {
        id: 1,
        candidat: {
          nom: 'Ben Ali', prenom: 'Ahmed', email: 'ahmed.benali@email.com',
          telephone: '+216 55 123 456', universite: 'ESPRIT',
          niveau: 'Master 2', specialite: 'Génie Logiciel'
        },
        offre: { id: 1, titre: 'DEV AI', domaine: 'Informatique', type: 'Ingénieur' },
        cvUrl: '#', dateDepot: new Date('2024-03-01'), statut: 'en_attente',
        lettreMotivation: 'Je suis très motivé pour rejoindre votre équipe et contribuer aux projets innovants.'
      },
      {
        id: 2,
        candidat: {
          nom: 'Trabelsi', prenom: 'Sarra', email: 'sarra.trabelsi@email.com',
          telephone: '+216 22 987 654', universite: 'INSAT',
          niveau: 'Licence', specialite: 'Informatique'
        },
        offre: { id: 1, titre: 'DEV AI', domaine: 'Informatique', type: 'Ingénieur' },
        cvUrl: '#', dateDepot: new Date('2024-03-05'), statut: 'acceptee'
      },
      {
        id: 3,
        candidat: {
          nom: 'Mansouri', prenom: 'Karim', email: 'karim.mansouri@email.com',
          telephone: '+216 98 456 789', universite: 'FST',
          niveau: 'Master 1', specialite: 'Réseaux & Télécoms'
        },
        offre: { id: 2, titre: 'Cybersécurité', domaine: 'Informatique', type: 'Ingénieur' },
        cvUrl: '#', dateDepot: new Date('2024-03-08'), statut: 'refusee'
      },
      {
        id: 4,
        candidat: {
          nom: 'Chabbi', prenom: 'Nour', email: 'nour.chabbi@email.com',
          telephone: '+216 71 234 567', universite: 'ISET',
          niveau: 'Licence', specialite: 'Développement Web'
        },
        offre: { id: 2, titre: 'Cybersécurité', domaine: 'Informatique', type: 'Technicien' },
        cvUrl: '#', dateDepot: new Date('2024-03-10'), statut: 'en_attente'
      }
    ];
  }
}
