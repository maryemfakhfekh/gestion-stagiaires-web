import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { OffreStage } from '../../shared/offre-stage.model';
import { SidebarComponent } from '../sidebar/sidebar';
import { DashboardComponent } from '../dashboard/dashboard';
import { OffresListComponent } from '../offres-list/offres-list';
import { OffreFormComponent } from '../offre-form/offre-form';
import { ProfilComponent, UserProfil } from '../profil/profil';
import { StageService } from '../../services/stage';
import { CandidaturesComponent } from '../candidatures/candidatures';

type ActiveView =
  | 'welcome' | 'dashboard' | 'list' | 'detail' | 'form' | 'profil'
  | 'candidatures' | 'stagiaires' | 'encadrants'
  | 'evaluations' | 'archives' | 'parametres';

@Component({
  selector: 'app-gestion-stages',
  standalone: true,
  imports: [
    CommonModule,
    SidebarComponent,
    DashboardComponent,
    OffresListComponent,
    OffreFormComponent,
    ProfilComponent,
    CandidaturesComponent
  ],
  templateUrl: './gestion-stages.html',
  styleUrls: ['./gestion-stages.css']
})
export class GestionStagesComponent implements OnInit {
  sidebarOpen      = false;
  sidebarCollapsed = false;
  avatarMenuOpen   = false;
  activeView: ActiveView = 'dashboard';
  selectedStage: OffreStage | null = null;
  candidaturesCount = 12;

  userProfil: UserProfil = {
    nomComplet: localStorage.getItem('nomComplet') || '',
    email:      localStorage.getItem('email')      || '',
    role:       localStorage.getItem('role')       || '',
    telephone:  localStorage.getItem('telephone')  || ''
  };

  offres: OffreStage[] = [];

  get pageTitle(): string {
    const titles: Record<string, string> = {
      dashboard:    'Tableau de bord',
      list:         'Sujets de stage',
      candidatures: 'Candidatures',
      stagiaires:   'Stagiaires',
      encadrants:   'Encadrants',
      evaluations:  'Évaluations',
      archives:     'Archives',
      parametres:   'Paramètres',
      profil:       'Mon profil',
      form:         'Formulaire',
      detail:       'Détail',
    };
    return titles[this.activeView] ?? 'Dashboard';
  }

  constructor(private router: Router, private stageService: StageService) {}

  ngOnInit(): void {
    this.userProfil = {
      nomComplet: localStorage.getItem('nomComplet') || '',
      email:      localStorage.getItem('email')      || '',
      role:       localStorage.getItem('role')       || '',
      telephone:  localStorage.getItem('telephone')  || ''
    };
    this.chargerMesOffres();
  }

  chargerMesOffres(): void {
    this.stageService.getMesOffres().subscribe({
      next: (data) => {
        this.offres = data.map((o: any) => ({
          id:              o.id,
          titre:           o.titre,
          description:     o.description,
          filiereCible:    o.filiereCible,
          cycleCible:      o.cycleCible,
          competences:     o.competencesCibles || [],
          statut:          o.estDisponible ? 'Ouvert' : 'Fermé',
          datePublication: new Date(o.datePublication),
          estDisponible:   o.estDisponible
        }));
      },
      error: (err) => console.error('Erreur chargement offres', err)
    });
  }

  get userName(): string {
    return localStorage.getItem('nomComplet') || 'Admin RH';
  }
  get userEmail(): string {
    return localStorage.getItem('email') || '';
  }
  get userInitials(): string {
    const parts = this.userName.trim().split(/\s+/);
    return parts.length >= 2
      ? (parts[0][0] + parts[1][0]).toUpperCase()
      : this.userName.slice(0, 2).toUpperCase();
  }

  get totalOffres(): number      { return this.offres.length; }
  get disponiblesCount(): number { return this.offres.filter(o => o.estDisponible).length; }

  goToWelcome()      { this.navigate('welcome');      }
  goToDashboard()    { this.navigate('dashboard');    }
  goToList()         { this.navigate('list');         }
  goToProfil()       { this.navigate('profil');       }
  goToCandidatures() { this.navigate('candidatures'); }
  goToStagiaires()   { this.navigate('stagiaires');   }
  goToEncadrants()   { this.navigate('encadrants');   }
  goToEvaluations()  { this.navigate('evaluations');  }
  goToArchives()     { this.navigate('archives');     }
  goToParametres()   { this.navigate('parametres');   }

  ouvrirFormulaire(stage: OffreStage | null = null) { this.navigate('form', stage); }
  voirDetail(stage: OffreStage) { this.navigate('detail', stage); }
  retourListe()   { this.navigate('list');      }
  retourAccueil() { this.navigate('dashboard'); }

  deconnecter() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  onProfilSaved(profil: UserProfil): void {
    this.userProfil = profil;
    localStorage.setItem('nomComplet', profil.nomComplet);
    localStorage.setItem('email',      profil.email);
    localStorage.setItem('telephone',  profil.telephone ?? '');
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.gtb-avatar-wrap')) this.avatarMenuOpen = false;
  }

  private navigate(view: ActiveView, stage: OffreStage | null = null): void {
    this.sidebarOpen   = false;
    this.activeView    = view;
    this.selectedStage = stage;
  }

  formatDate(date: any): string {
    return new Date(date).toLocaleDateString();
  }

  supprimerOffre(id: number | undefined): void {
    if (id === undefined) return;
    this.stageService.supprimerOffre(id).subscribe({
      next:  () => { this.offres = this.offres.filter(o => o.id !== id); this.navigate('list'); },
      error: (err) => console.error('Erreur suppression', err)
    });
  }

  onSauvegarder(offre: OffreStage): void {
    const payload = {
      titre:             offre.titre,
      description:       offre.description,
      filiereCible:      offre.filiereCible,
      cycleCible:        offre.cycleCible,
      competencesCibles: offre.competences,
      estDisponible:     offre.estDisponible
    };
    if (!offre.id) {
      this.stageService.publierOffre(payload).subscribe({
        next:  () => { this.chargerMesOffres(); this.navigate('list'); },
        error: (err) => console.error('Erreur publication', err)
      });
    } else {
      this.stageService.modifierOffre(offre.id, payload).subscribe({
        next:  () => { this.chargerMesOffres(); this.navigate('list'); },
        error: (err) => console.error('Erreur modification', err)
      });
    }
  }
}
