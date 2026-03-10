import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OffreStage } from '../../shared/offre-stage.model';

export interface ActivityItem {
  type:  'new' | 'open' | 'candidature' | 'closed';
  color: 'orange' | 'green' | 'blue' | 'red';
  text:  string;
  time:  string;
}

export interface Candidature {
  nom: string;
  sujet?: string;
  filiere?: string;
  statut: 'EN_ATTENTE' | 'ACCEPTEE' | 'REFUSEE';
  date?: Date | string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent implements OnInit, OnDestroy {

  @Input() userName          = 'Responsable RH';
  @Input() userInitials      = 'RH';
  @Input() offres: OffreStage[] = [];
  @Input() totalOffres       = 0;
  @Input() disponiblesCount  = 0;
  @Input() candidaturesCount = 0;
  @Input() sidebarCollapsed  = false;

  // ✅ Propriétés manquantes ajoutées
  @Input() candidaturesEnAttente = 0;
  @Input() candidaturesAcceptees = 0;
  @Input() candidaturesRefusees  = 0;
  @Input() dernieresCandidatures: Candidature[] = [];

  @Output() openSidebar      = new EventEmitter<void>();
  @Output() toggleSidebar    = new EventEmitter<void>();
  @Output() goList           = new EventEmitter<void>();
  @Output() openForm         = new EventEmitter<void>();
  @Output() voirDetail       = new EventEmitter<OffreStage>();
  @Output() goProfil         = new EventEmitter<void>();
  @Output() logout           = new EventEmitter<void>();
  @Output() goCandidatures   = new EventEmitter<void>(); // ✅ Ajouté

  avatarMenuOpen = false;

  monthlyData = [
    { month: 'Jan', val: 10, pct: 50,  active: false },
    { month: 'Fév', val: 15, pct: 75,  active: false },
    { month: 'Mar', val: 8,  pct: 40,  active: false },
    { month: 'Avr', val: 12, pct: 60,  active: true  },
    { month: 'Mai', val: 20, pct: 100, active: true  },
    { month: 'Jun', val: 18, pct: 90,  active: true  },
  ];
  currentTime    = '';
  today          = '';
  private timer: any;

  /* ===== GREETING ===== */
  get greetingMessage(): string {
    const h = new Date().getHours();
    if (h >= 5  && h < 12) return 'Bonjour';
    if (h >= 12 && h < 18) return 'Bon après-midi';
    if (h >= 18 && h < 22) return 'Bonsoir';
    return 'Bonne nuit';
  }

  /* ===== TAUX OUVERTURE ===== */
  get tauxOuverture(): number {
    if (this.totalOffres === 0) return 0;
    return Math.round((this.disponiblesCount / this.totalOffres) * 100);
  }

  /* Valeurs SVG donut (circonférence = 2π×30 ≈ 188.5) */
  get donutOpen():  number { return (this.tauxOuverture / 100) * 188.5; }
  get donutTotal(): number { return 188.5 - this.donutOpen; }

  /* ===== BAR WIDTHS ===== */
  getBarWidth(index: number): string {
    const widths = ['85%', '72%', '60%', '48%', '35%'];
    return widths[index] ?? '30%';
  }

  /* ===== ACTIVITÉ RÉCENTE ===== */
  get recentActivity(): ActivityItem[] {
    const items: ActivityItem[] = [];

    if (this.candidaturesCount > 0) {
      items.push({ type: 'candidature', color: 'blue', text: `${this.candidaturesCount} candidature(s) en cours`, time: "Aujourd'hui" });
    }

    const withDate = this.offres.filter(o => o.datePublication != null);
    const recent = [...withDate]
      .sort((a, b) => new Date(b.datePublication!).getTime() - new Date(a.datePublication!).getTime())
      .slice(0, 4);

    recent.forEach(o => {
      items.push(o.estDisponible
        ? { type: 'open',   color: 'green', text: `Offre "${o.titre}" est ouverte`, time: this.timeAgo(o.datePublication) }
        : { type: 'closed', color: 'red',   text: `Offre "${o.titre}" est fermée`,  time: this.timeAgo(o.datePublication) }
      );
    });

    return items.slice(0, 5);
  }

  /* ===== TOGGLE AVATAR MENU ===== */
  toggleAvatarMenu(): void {
    this.avatarMenuOpen = !this.avatarMenuOpen;
  }

  /* Ferme le menu si on clique ailleurs */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.dash-avatar-wrap')) {
      this.avatarMenuOpen = false;
    }
  }

  /* ===== LIFECYCLE ===== */
  ngOnInit(): void {
    this.updateTime();
    this.timer = setInterval(() => this.updateTime(), 1000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  /* ===== HELPERS ===== */
  private updateTime(): void {
    const now = new Date();
    this.currentTime = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    this.today = now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  private timeAgo(date: any): string {
    if (!date) return 'Date inconnue';
    const diff  = Date.now() - new Date(date).getTime();
    const mins  = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days  = Math.floor(diff / 86400000);
    if (mins  < 1)   return 'À l\'instant';
    if (mins  < 60)  return `Il y a ${mins} min`;
    if (hours < 24)  return `Il y a ${hours}h`;
    if (days  === 1) return 'Hier';
    return `Il y a ${days} jours`;
  }

  formatDate(date?: Date | string): string {
    if (!date) return 'Non daté';
    const d = new Date(date);
    const diff = Date.now() - d.getTime();
    if (diff < 86400000 * 2) return 'Récent';
    return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  }

  // ✅ Méthodes manquantes ajoutées
  getInitials(nom: string): string {
    if (!nom) return '?';
    return nom
      .split(' ')
      .map(n => n.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');
  }

  getAvatarColor(nom: string): string {
    const colors = [
      '#4f46e5', '#7c3aed', '#db2777', '#dc2626',
      '#d97706', '#059669', '#0284c7', '#0891b2'
    ];
    if (!nom) return colors[0];
    const index = nom.charCodeAt(0) % colors.length;
    return colors[index];
  }
}
