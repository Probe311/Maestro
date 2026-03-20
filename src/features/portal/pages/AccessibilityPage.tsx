import { useState } from 'react';
import { Layout } from '../../../shared/components/Layout';
import { Checkbox } from '../../../shared/components/Checkbox';
import { Button } from '../../../shared/components/Button';

export default function AccessibilityPage() {
  const [accessibleMode, setAccessibleMode] = useState(false);

  const user = {
    firstName: 'Julien',
    lastName: 'VAISSIER',
    role: 'parent',
  };

  return (
    <Layout user={user}>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Accessibilité</h1>

        <div className="mb-6">
          <Checkbox
            label="Activer le mode accessible"
            checked={accessibleMode}
            onChange={(e) => setAccessibleMode(e.target.checked)}
          />
        </div>

        <div className="border-2 border-info-200 rounded-lg p-6 bg-gray-50 max-h-96 overflow-y-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-4">AIDE A L'ACCESSIBILITE</h2>

          <div className="space-y-6">
            <section>
              <h3 className="font-semibold text-gray-900 mb-2">Accès usager</h3>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                <li>
                  Le champ de Recherche permet de lancer une recherche sur les caractères des colonnes 
                  (la recherche ne tient pas compte de la casse).
                </li>
              </ul>
            </section>

            <section>
              <h3 className="font-semibold text-gray-900 mb-2">Navigation au clavier</h3>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                <li>
                  La touche Tabulation permet d'aller à l'élément suivant d'une page.
                </li>
                <li>
                  La combinaison des touches Shift + Tabulation permet d'aller à l'élément précédent d'une page.
                </li>
                <li>
                  La touche espace permet: - de cocher / décocher des cases
                </li>
              </ul>
            </section>
          </div>
        </div>

        <div className="mt-6 flex gap-4">
          <Button variant="secondary">
            <i className="fas fa-download mr-2" />
            Télécharger
          </Button>
          <Button variant="outline">
            Retour
          </Button>
        </div>

        {/* Plan du site */}
        <div className="mt-8 border-t border-gray-200 pt-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Plan</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <i className="fas fa-home text-info-600" />
                <span className="font-medium text-gray-900">Accueil</span>
              </div>
              <ul className="text-sm text-gray-600 space-y-1 ml-6">
                <li>Présentation</li>
              </ul>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <i className="fas fa-users text-info-600" />
                <span className="font-medium text-gray-900">Famille</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <i className="fas fa-user-graduate text-info-600" />
                <span className="font-medium text-gray-900">Elèves</span>
              </div>
              <ul className="text-sm text-gray-600 space-y-1 ml-6">
                <li>Fiche d'un élève</li>
                <li>Cours</li>
                <li>Historique</li>
                <li>Répertoire</li>
              </ul>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <i className="fas fa-file-invoice text-info-600" />
                <span className="font-medium text-gray-900">Facturation</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <i className="fas fa-universal-access text-info-600" />
                <span className="font-medium text-gray-900">Accessibilité</span>
              </div>
              <ul className="text-sm text-gray-600 space-y-1 ml-6">
                <li>Aide</li>
                <li>Plan</li>
              </ul>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <i className="fas fa-sign-out-alt text-info-600" />
                <span className="font-medium text-gray-900">Déconnexion</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

