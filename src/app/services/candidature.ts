import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Candidature } from '../shared/candidature.model';

@Injectable({
  providedIn: 'root'
})
export class CandidatureService {
  private apiUrl = 'http://localhost:8089/api/candidatures';

  constructor(private http: HttpClient) {}

  getCandidatures(): Observable<Candidature[]> {
    return this.http.get<Candidature[]>(this.apiUrl);
  }

  getCandidatureById(id: number): Observable<Candidature> {
    return this.http.get<Candidature>(`${this.apiUrl}/${id}`);
  }

  updateStatut(id: number, statut: 'acceptee' | 'refusee' | 'en_attente'): Observable<Candidature> {
    return this.http.patch<Candidature>(`${this.apiUrl}/${id}/statut`, { statut });
  }

  deleteCandidature(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Mock data pour les tests
  getMockCandidatures(): Candidature[] {
    return [
      {
        id: 1,
        candidat: {
          nom: 'Ben Ali',
          prenom: 'Ahmed',
          email: 'ahmed.benali@email.com',
          telephone: '+216 55 123 456',
          universite: 'ESPRIT',
          niveau: 'Master 2',
          specialite: 'Génie Logiciel'
        },
        offre: { id: 1, titre: 'DEV AI', domaine: 'Informatique', type: 'Ingénieur' },
        cvUrl: '/assets/cvs/cv1.pdf',
        dateDepot: new Date('2024-03-01'),
        statut: 'en_attente',
        lettreMotivation: 'Je suis très motivé pour rejoindre votre équipe...'
      },
      {
        id: 2,
        candidat: {
          nom: 'Trabelsi',
          prenom: 'Sarra',
          email: 'sarra.trabelsi@email.com',
          telephone: '+216 22 987 654',
          universite: 'INSAT',
          niveau: 'Licence',
          specialite: 'Informatique'
        },
        offre: { id: 1, titre: 'DEV AI', domaine: 'Informatique', type: 'Ingénieur' },
        cvUrl: '/assets/cvs/cv2.pdf',
        dateDepot: new Date('2024-03-05'),
        statut: 'acceptee'
      },
      {
        id: 3,
        candidat: {
          nom: 'Mansouri',
          prenom: 'Karim',
          email: 'karim.mansouri@email.com',
          telephone: '+216 98 456 789',
          universite: 'FST',
          niveau: 'Master 1',
          specialite: 'Réseaux & Télécoms'
        },
        offre: { id: 2, titre: 'Cybersécurité', domaine: 'Informatique', type: 'Ingénieur' },
        cvUrl: '/assets/cvs/cv3.pdf',
        dateDepot: new Date('2024-03-08'),
        statut: 'refusee'
      },
      {
        id: 4,
        candidat: {
          nom: 'Chabbi',
          prenom: 'Nour',
          email: 'nour.chabbi@email.com',
          telephone: '+216 71 234 567',
          universite: 'ISET',
          niveau: 'Licence',
          specialite: 'Développement Web'
        },
        offre: { id: 2, titre: 'Cybersécurité', domaine: 'Informatique', type: 'Technicien' },
        cvUrl: '/assets/cvs/cv4.pdf',
        dateDepot: new Date('2024-03-10'),
        statut: 'en_attente'
      }
    ];
  }
}
