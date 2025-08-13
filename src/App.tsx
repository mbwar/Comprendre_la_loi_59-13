import React, { useState } from 'react';
import { CheckCircle, XCircle, AlertTriangle, BookOpen, Calculator, FileText, HelpCircle, Building, Shield, Users } from 'lucide-react';

interface ChantierData {
  destination: string;
  etages: number;
  superficieCouverteTotale: number;
  superficieAutresUsages: number;
  plusieursConstructions: boolean;
  permisUnique: boolean;
  structurePorteuse: string;
  compteEtatCollectivites: boolean;
  typeOuvrage: string;
}

function App() {
  const [activeTab, setActiveTab] = useState('evaluateur');
  const [activeConditionsTab, setActiveConditionsTab] = useState('trc');
  const [chantierData, setChantierData] = useState<ChantierData>({
    destination: '',
    etages: 0,
    superficieCouverteTotale: 0,
    superficieAutresUsages: 0,
    plusieursConstructions: false,
    permisUnique: false,
    structurePorteuse: '',
    compteEtatCollectivites: false,
    typeOuvrage: ''
  });

  const evaluateAssujettissement = () => {
    const { 
      destination, 
      etages, 
      superficieCouverteTotale, 
      superficieAutresUsages, 
      plusieursConstructions, 
      permisUnique,
      structurePorteuse,
      compteEtatCollectivites,
      typeOuvrage
    } = chantierData;

    // Exclusions générales (Art. 157-19)
    if (compteEtatCollectivites) {
      return {
        assujetti: false,
        raison: "Exclusion - Ouvrage construit pour le compte de l'État ou des collectivités territoriales",
        reference: "Article 157-19, alinéa 1°"
      };
    }

    const ouvragesExclus = [
      'maritime', 'fluvial', 'lacustre', 'infrastructure', 'route', 'autoroute', 
      'pont', 'barrage', 'digue', 'château_eau', 'reservoir', 'routier', 
      'portuaire', 'aeroportuaire', 'ferroviaire', 'pietonnier', 'telecommunication',
      'souterrain', 'transport_energie', 'production_energie', 'modification_existante'
    ];

    if (ouvragesExclus.includes(typeOuvrage)) {
      return {
        assujetti: false,
        raison: "Exclusion - Type d'ouvrage non assujetti",
        reference: "Article 157-19, alinéas 2° à 5°"
      };
    }

    // Critères d'assujettissement (Art. 157-18)
    
    // Habitation pure
    if (destination === 'habitation') {
      if (etages > 3 || superficieCouverteTotale > 800) {
        return {
          assujetti: true,
          raison: "Habitation avec plus de 3 étages ou superficie > 800 m²",
          reference: "Article 157-18, alinéa 1°"
        };
      }
    }

    // Habitation mixte
    if (destination === 'habitation_mixte') {
      if (etages > 3 || superficieCouverteTotale > 800 || superficieAutresUsages > 400) {
        return {
          assujetti: true,
          raison: "Habitation mixte dépassant les seuils",
          reference: "Article 157-18, alinéa 2°"
        };
      }
    }

    // Autres usages (3° à 7°)
    const autresUsages = ['hotelier', 'industriel', 'commercial', 'lieu_culte', 'sportif', 'gradins'];
    if (autresUsages.includes(destination) && superficieCouverteTotale > 400) {
      return {
        assujetti: true,
        raison: "Usage spécialisé avec superficie > 400 m²",
        reference: "Article 157-18, alinéas 3° à 7°"
      };
    }

    // Chantier avec plusieurs constructions
    if (plusieursConstructions && permisUnique) {
      return {
        assujetti: true,
        raison: "Chantier comportant plusieurs constructions avec permis unique",
        reference: "Article 157-18, dernier alinéa"
      };
    }

    return {
      assujetti: false,
      raison: "Ne respecte pas les critères d'assujettissement",
      reference: "Article 157-18"
    };
  };

  const evaluateRCD = () => {
    const result = evaluateAssujettissement();
    if (!result.assujetti) return result;

    const { structurePorteuse, typeOuvrage } = chantierData;

    // Exclusions spécifiques à la RCD (Art. 157-19)
    const structuresExclues = ['autre'];
    const ouvragesExclusRCD = ['silo', 'station_epuration', 'eolienne', 'usine_chimique'];

    if (structuresExclues.includes(structurePorteuse)) {
      return {
        assujetti: false,
        raison: "Structure porteuse non éligible à la RCD",
        reference: "Article 157-19, avant-dernier tiret"
      };
    }

    if (ouvragesExclusRCD.includes(typeOuvrage)) {
      return {
        assujetti: false,
        raison: "Type d'ouvrage exclu de la RCD",
        reference: "Article 157-19, dernier tiret"
      };
    }

    return {
      assujetti: true,
      raison: "Assujetti à la RCD selon les critères",
      reference: "Article 157-10"
    };
  };

  const TabButton = ({ id, icon: Icon, label, isActive, onClick }: any) => (
    <button
      onClick={() => onClick(id)}
      className={`flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all ${
        isActive
          ? 'bg-blue-600 text-white shadow-md'
          : 'text-gray-600 hover:bg-gray-100'
      }`}
    >
      <Icon size={20} />
      <span className="hidden sm:block">{label}</span>
    </button>
  );

  const renderEvaluateur = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          <Calculator className="mr-3 text-blue-600" />
          Évaluateur d'Assujettissement
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Destination principale
            </label>
            <select
              value={chantierData.destination}
              onChange={(e) => setChantierData({...chantierData, destination: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Sélectionner...</option>
              <option value="habitation">Habitation pure</option>
              <option value="habitation_mixte">Habitation + autres usages</option>
              <option value="hotelier">Usage hôtelier/hébergement</option>
              <option value="industriel">Usage industriel/commercial</option>
              <option value="lieu_culte">Lieu de culte/établissement médical</option>
              <option value="sportif">Activités sportives</option>
              <option value="gradins">Gradins/tribunes</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre d'étages
            </label>
            <input
              type="number"
              value={chantierData.etages}
              onChange={(e) => setChantierData({...chantierData, etages: parseInt(e.target.value) || 0})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              min="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Superficie couverte totale (m²)
            </label>
            <input
              type="number"
              value={chantierData.superficieCouverteTotale}
              onChange={(e) => setChantierData({...chantierData, superficieCouverteTotale: parseInt(e.target.value) || 0})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              min="0"
            />
          </div>

          {chantierData.destination === 'habitation_mixte' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Superficie autres usages (m²)
              </label>
              <input
                type="number"
                value={chantierData.superficieAutresUsages}
                onChange={(e) => setChantierData({...chantierData, superficieAutresUsages: parseInt(e.target.value) || 0})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
              />
            </div>
          )}

          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-6">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={chantierData.plusieursConstructions}
                  onChange={(e) => setChantierData({...chantierData, plusieursConstructions: e.target.checked})}
                  className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                Plusieurs constructions
              </label>
              
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={chantierData.permisUnique}
                  onChange={(e) => setChantierData({...chantierData, permisUnique: e.target.checked})}
                  className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                Permis de construire unique
              </label>
              
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={chantierData.compteEtatCollectivites}
                  onChange={(e) => setChantierData({...chantierData, compteEtatCollectivites: e.target.checked})}
                  className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                Pour compte État/Collectivités
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Structure porteuse (pour RCD)
            </label>
            <select
              value={chantierData.structurePorteuse}
              onChange={(e) => setChantierData({...chantierData, structurePorteuse: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Sélectionner...</option>
              <option value="beton">Béton/Béton armé/Béton précontraint</option>
              <option value="acier">Acier</option>
              <option value="maconnerie">Maçonnerie en moellons</option>
              <option value="autre">Autre</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type d'ouvrage spécifique
            </label>
            <select
              value={chantierData.typeOuvrage}
              onChange={(e) => setChantierData({...chantierData, typeOuvrage: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Aucun (construction classique)</option>
              <option value="silo">Silo</option>
              <option value="station_epuration">Station d'épuration</option>
              <option value="eolienne">Éolienne</option>
              <option value="usine_chimique">Usine chimique/pétrochimique</option>
              <option value="maritime">Ouvrage maritime/fluvial</option>
              <option value="infrastructure">Infrastructure/ouvrage d'art</option>
              <option value="modification_existante">Modification d'existant</option>
            </select>
          </div>
        </div>

        <div className="mt-8 p-6 bg-gray-50 rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Résultats de l'évaluation</h3>
          
          {/* TRC */}
          <div className="mb-4 p-4 rounded-lg border-2 border-dashed">
            {(() => {
              const result = evaluateAssujettissement();
              return (
                <div className={`flex items-center ${result.assujetti ? 'text-green-700' : 'text-red-700'}`}>
                  {result.assujetti ? <CheckCircle className="mr-2" /> : <XCircle className="mr-2" />}
                  <div>
                    <strong>Assurance TRC :</strong> {result.assujetti ? 'OBLIGATOIRE' : 'NON OBLIGATOIRE'}
                    <p className="text-sm mt-1">{result.raison}</p>
                    <p className="text-xs mt-1 font-medium">Référence : {result.reference}</p>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* RCD */}
          <div className="p-4 rounded-lg border-2 border-dashed">
            {(() => {
              const result = evaluateRCD();
              return (
                <div className={`flex items-center ${result.assujetti ? 'text-green-700' : 'text-red-700'}`}>
                  {result.assujetti ? <CheckCircle className="mr-2" /> : <XCircle className="mr-2" />}
                  <div>
                    <strong>Assurance RCD :</strong> {result.assujetti ? 'OBLIGATOIRE' : 'NON OBLIGATOIRE'}
                    <p className="text-sm mt-1">{result.raison}</p>
                    <p className="text-xs mt-1 font-medium">Référence : {result.reference}</p>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );

  const renderGuides = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          <BookOpen className="mr-3 text-blue-600" />
          Guide des Assurances Construction
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* TRC */}
          <div className="bg-blue-50 p-6 rounded-lg">
            <h3 className="text-xl font-bold text-blue-900 mb-4 flex items-center">
              <Building className="mr-2" />
              Assurance Tous Risques Chantier (TRC)
            </h3>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-blue-800 mb-2">Qui doit s'assurer ? (Art. 157-1)</h4>
                <ul className="text-sm text-blue-700 space-y-1 ml-4">
                  <li>• <strong>Maître d'ouvrage :</strong> Garantie dommages à l'ouvrage + RC chantier</li>
                  <li>• <strong>Architecte/Ingénieur :</strong> RC chantier</li>
                  <li>• <strong>Entrepreneurs :</strong> RC chantier</li>
                  <li>• <strong>Prestataires de service :</strong> RC chantier</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-blue-800 mb-2">Garantie Dommages à l'Ouvrage</h4>
                <div className="bg-white p-3 rounded border">
                  <p className="text-sm text-gray-700 mb-2"><strong>Couvre :</strong> Dommages à l'ouvrage, matériaux et matériels</p>
                  <p className="text-sm text-red-600 mb-1"><strong>Exclusions (Art. 157-2) :</strong></p>
                  <ul className="text-xs text-red-600 ml-4 space-y-1">
                    <li>• Catastrophes naturelles (séisme, ouragan, etc.)</li>
                    <li>• Guerre, émeutes, terrorisme</li>
                    <li>• Risques atomiques</li>
                    <li>• Corrosion, oxydation, usure</li>
                    <li>• Tempête et dégâts des eaux liés</li>
                    <li>• Réparations provisoires non autorisées</li>
                    <li>• Manquants d'inventaire (sauf vol par effraction)</li>
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-blue-800 mb-2">Garantie RC Chantier</h4>
                <div className="bg-white p-3 rounded border">
                  <p className="text-sm text-gray-700 mb-2"><strong>Montant minimum :</strong> 4 à 40 millions DH selon projet (Art. 157-6)</p>
                  <p className="text-sm text-green-600 mb-1"><strong>Couvre :</strong> Dommages aux tiers et à l'ouvrage</p>
                  <p className="text-sm text-red-600 mb-1"><strong>Exclusions principales (Art. 157-4) :</strong></p>
                  <ul className="text-xs text-red-600 ml-4 space-y-1">
                    <li>• Défaut d'étude de sol</li>
                    <li>• Défaut d'étude de mitoyenneté (≥5 étages)</li>
                    <li>• Véhicules (sauf exceptions)</li>
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-blue-800 mb-2">Définition des Tiers (Art. 157-5)</h4>
                <div className="bg-white p-3 rounded border">
                  <p className="text-sm text-red-600 mb-1"><strong>Exclus de la notion de tiers :</strong></p>
                  <ul className="text-xs text-red-600 ml-4 space-y-1">
                    <li>• Le maître d'ouvrage</li>
                    <li>• Architecte, ingénieur, entrepreneurs, sous-traitants</li>
                    <li>• Leurs représentants légaux</li>
                    <li>• Leurs salariés (dommages corporels pendant service)</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* RCD */}
          <div className="bg-green-50 p-6 rounded-lg">
            <h3 className="text-xl font-bold text-green-900 mb-4 flex items-center">
              <Shield className="mr-2" />
              Assurance Responsabilité Civile Décennale (RCD)
            </h3>

            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-green-800 mb-2">Qui doit s'assurer ? (Art. 157-10)</h4>
                <p className="text-sm text-green-700 mb-2">
                  Toute personne dont la responsabilité civile décennale peut être engagée selon l'article 769 du COC
                </p>
                <ul className="text-sm text-green-700 ml-4">
                  <li>• Architectes, ingénieurs</li>
                  <li>• Entrepreneurs, sous-traitants</li>
                  <li>• Bureaux d'études, contrôleurs techniques</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-green-800 mb-2">Couverture</h4>
                <div className="bg-white p-3 rounded border">
                  <p className="text-sm text-gray-700 mb-2"><strong>Durée :</strong> 10 ans à partir de la réception</p>
                  <p className="text-sm text-gray-700 mb-2"><strong>Objet :</strong> Réparation des dommages à l'ouvrage</p>
                  <p className="text-sm text-red-600 mb-1"><strong>Exclusions (Art. 157-11) :</strong></p>
                  <ul className="text-xs text-red-600 ml-4 space-y-1">
                    <li>• Guerre, émeutes, terrorisme</li>
                    <li>• Non-respect des réserves du bureau de contrôle</li>
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-green-800 mb-2">Maintien de Garantie (Art. 157-13)</h4>
                <div className="bg-white p-3 rounded border">
                  <p className="text-sm text-gray-700">
                    La garantie est maintenue pendant toute la durée de la responsabilité décennale, 
                    même en cas de suspension ou résiliation du contrat.
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-green-800 mb-2">Attestation Obligatoire (Art. 157-15)</h4>
                <div className="bg-white p-3 rounded border">
                  <p className="text-sm text-gray-700">
                    Attestation d'assurance (&lt; 3 mois) obligatoire pour la demande de permis d'habiter 
                    ou certificat de conformité.
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-green-800 mb-2">Mention lors des Transferts (Art. 157-17)</h4>
                <div className="bg-white p-3 rounded border">
                  <p className="text-sm text-gray-700">
                    Tout acte de transfert avant 10 ans doit mentionner l'existence ou l'absence de l'assurance RCD.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderConditionsGenerales = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          <FileText className="mr-3 text-indigo-600" />
          Conditions Générales-Type des Contrats d'Assurance Construction
        </h2>

        {/* Navigation des conditions générales */}
        <div className="mb-6">
          <div className="flex space-x-2 border-b border-gray-200">
            <button
              onClick={() => setActiveConditionsTab('trc')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                activeConditionsTab === 'trc'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Conditions Générales TRC
            </button>
            <button
              onClick={() => setActiveConditionsTab('rcd')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                activeConditionsTab === 'rcd'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Conditions Générales RCD
            </button>
          </div>
        </div>

        {/* Contenu des conditions générales */}
        {activeConditionsTab === 'trc' && (
          <div className="bg-blue-50 p-6 rounded-lg">
            <h3 className="text-xl font-bold text-blue-900 mb-6 flex items-center">
              <Building className="mr-2" />
              Conditions Générales-Type - Assurance Tous Risques Chantier
            </h3>
            
            <div className="space-y-6 text-sm">
              {/* Titre I - Dispositions générales */}
              <div className="bg-white p-4 rounded border border-blue-200">
                <h4 className="font-bold text-blue-800 mb-3">TITRE I - DISPOSITIONS GÉNÉRALES</h4>
                
                <div className="space-y-3">
                  <div>
                    <h5 className="font-semibold text-blue-700 mb-2">Article 2 - Définitions</h5>
                    <div className="space-y-2 text-blue-600">
                      <p><strong>Assuré :</strong></p>
                      <ul className="ml-4 space-y-1">
                        <li>• Pour la garantie dommages à l'ouvrage : le maître de l'ouvrage</li>
                        <li>• Pour la garantie RC chantier : le maître de l'ouvrage, l'architecte, l'ingénieur et toute personne ayant conclu un contrat de louage d'ouvrage ou de prestation de service</li>
                      </ul>
                      
                      <p><strong>Tiers :</strong> Toute personne à l'exclusion :</p>
                      <ul className="ml-4 space-y-1">
                        <li>• Du maître de l'ouvrage</li>
                        <li>• De l'ingénieur, architecte et intervenants du chantier</li>
                        <li>• De leurs représentants légaux</li>
                        <li>• De leurs salariés (dommages corporels pendant service)</li>
                      </ul>
                      
                      <p><strong>Dommage immatériel :</strong> Pertes indirectes, privation de jouissance, insuffisance de rendement, impropriété à la destination</p>
                      
                      <p><strong>Bâtiments existants :</strong> Parties existantes avant souscription + mitoyenneté</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Titre II - Les garanties */}
              <div className="bg-white p-4 rounded border border-blue-200">
                <h4 className="font-bold text-blue-800 mb-3">TITRE II - LES GARANTIES DU CONTRAT</h4>
                
                <div className="space-y-4">
                  <div>
                    <h5 className="font-semibold text-blue-700 mb-2">Chapitre I - Dommages à l'ouvrage</h5>
                    
                    <div className="space-y-3 text-blue-600">
                      <div>
                        <p><strong>Article 3 - Objet de la garantie :</strong></p>
                        <p>Réparation des dommages à l'ouvrage, matériaux et matériels + frais de démolition/déblaiement</p>
                      </div>
                      
                      <div>
                        <p><strong>Article 4 - Exclusions (22 exclusions) :</strong></p>
                        <ul className="ml-4 space-y-1">
                          <li>1. Faute intentionnelle ou dolosive</li>
                          <li>2. Catastrophes naturelles (séisme, ouragan, etc.)</li>
                          <li>3. Guerre, émeutes, terrorisme</li>
                          <li>4. Risques atomiques</li>
                          <li>5. Corrosion, oxydation, usure</li>
                          <li>6. Tempête et dégâts des eaux liés</li>
                          <li>7. Réparations provisoires non autorisées</li>
                          <li>8. Manquants d'inventaire (sauf vol par effraction)</li>
                          <li>9. Non-respect réserves bureau de contrôle</li>
                          <li>10. Dommages immatériels, retards</li>
                          <li>11. Plans, dessins, archives</li>
                          <li>12. Biens hors périmètre chantier</li>
                          <li>13. Bâtiments existants et parties réceptionnées</li>
                          <li>14. Installations provisoires</li>
                          <li>15. Remblais non compactés</li>
                          <li>16. Arrêt travaux {'>'} 45 jours (sauf force majeure)</li>
                          <li>17-19. Frais sols instables, évacuation eaux</li>
                          <li>20. Matériaux défectueux (limité aux objets directement endommagés)</li>
                          <li>21. Données électroniques (sauf dommages matériels consécutifs)</li>
                          <li>22. Cybercriminalité</li>
                        </ul>
                      </div>
                      
                      <div>
                        <p><strong>Article 6 - Limites de garantie :</strong></p>
                        <ul className="ml-4 space-y-1">
                          <li>• Si travaux {'<'} 500M DH : plafond = montant travaux</li>
                          <li>• Si travaux ≥ 500M DH : plafond = 500M DH</li>
                          <li>• Multi-ouvrages : max 1 milliard DH</li>
                          <li>• Démolition/déblaiement : min 1/10 montant travaux</li>
                        </ul>
                      </div>
                      
                      <div>
                        <p><strong>Article 7 - Franchise :</strong></p>
                        <ul className="ml-4 space-y-1">
                          <li>• 7% du montant dommages OU 20 000 DH maximum</li>
                          <li>• Le maximum des deux montants</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h5 className="font-semibold text-blue-700 mb-2">Chapitre II - Responsabilité civile chantier</h5>
                    
                    <div className="space-y-3 text-blue-600">
                      <div>
                        <p><strong>Article 10 - Objet :</strong></p>
                        <ul className="ml-4 space-y-1">
                          <li>• RC pour dommages aux tiers</li>
                          <li>• RC pour dommages à l'ouvrage (sauf maître d'ouvrage)</li>
                        </ul>
                      </div>
                      
                      <div>
                        <p><strong>Article 11 - Exclusions :</strong></p>
                        <ul className="ml-4 space-y-1">
                          <li>1. Faute intentionnelle</li>
                          <li>2. Défaut d'étude de sol</li>
                          <li>3. Défaut d'étude mitoyenneté (≥5 étages)</li>
                          <li>4. Véhicules (sauf exceptions spécifiques)</li>
                        </ul>
                      </div>
                      
                      <div>
                        <p><strong>Article 12 - Limites :</strong></p>
                        <ul className="ml-4 space-y-1">
                          <li>• Tiers : 50% travaux (min 4M, max 40M DH)</li>
                          <li>• Ouvrage : 4M DH minimum</li>
                        </ul>
                      </div>
                      
                      <div>
                        <p><strong>Article 13 - Franchise :</strong></p>
                        <ul className="ml-4 space-y-1">
                          <li>• Dommages matériels : max 50 000 DH</li>
                          <li>• Dommages corporels : max 1 000 DH</li>
                          <li>• Non opposable aux tiers ni au maître d'ouvrage</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Titre III - Fonctionnement */}
              <div className="bg-white p-4 rounded border border-blue-200">
                <h4 className="font-bold text-blue-800 mb-3">TITRE III - FONCTIONNEMENT DU CONTRAT</h4>
                
                <div className="space-y-3 text-blue-600">
                  <div>
                    <p><strong>Article 14 - Durée :</strong> Durée du chantier</p>
                  </div>
                  
                  <div>
                    <p><strong>Article 17 - Contrôle technique :</strong></p>
                    <ul className="ml-4 space-y-1">
                      <li>• Examen plans et cahier des charges</li>
                      <li>• Étude sol et fondations</li>
                      <li>• Contrôle exécution travaux</li>
                      <li>• Bureau indépendant (pas de conception ni direction)</li>
                    </ul>
                  </div>
                  
                  <div>
                    <p><strong>Article 18 - Obligations de déclaration :</strong></p>
                    <ul className="ml-4 space-y-1">
                      <li>• À la souscription : plans architecte + rapport étude sol</li>
                      <li>• Arrêt travaux {'>'} 45 jours : 15 jours</li>
                      <li>• Achèvement : 30 jours</li>
                      <li>• Réception : 30 jours + PV</li>
                      <li>• Montant définitif : 90 jours après réception</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Titre IV - Sinistres */}
              <div className="bg-white p-4 rounded border border-blue-200">
                <h4 className="font-bold text-blue-800 mb-3">TITRE IV - DÉCLARATION ET RÈGLEMENT DES SINISTRES</h4>
                
                <div className="space-y-3 text-blue-600">
                  <div>
                    <p><strong>Article 20 - Obligations en cas de sinistre :</strong></p>
                    <ul className="ml-4 space-y-1">
                      <li>• Déclaration : 5 jours (2 jours pour vol)</li>
                      <li>• Mesures de sauvegarde immédiates</li>
                      <li>• Transmission documents : 5 jours</li>
                      <li>• Autorisation réparations (10 jours de silence = accord)</li>
                      <li>• Conservation parties endommagées</li>
                    </ul>
                  </div>
                  
                  <div>
                    <p><strong>Article 22 - Paiement :</strong> 30 jours après accord amiable</p>
                  </div>
                  
                  <div>
                    <p><strong>Article 23 - Subrogation :</strong> Renonciation si responsable assuré chez même assureur</p>
                  </div>
                  
                  <div>
                    <p><strong>Article 24 - Règle proportionnelle :</strong> Non applicable</p>
                  </div>
                </div>
              </div>

              {/* Titre V - Prescription */}
              <div className="bg-white p-4 rounded border border-blue-200">
                <h4 className="font-bold text-blue-800 mb-3">TITRE V - PRESCRIPTION</h4>
                <p className="text-blue-600"><strong>Article 25 :</strong> 2 ans à compter de l'événement</p>
              </div>
            </div>
          </div>
        )}

        {activeConditionsTab === 'rcd' && (
          <div className="bg-green-50 p-6 rounded-lg">
            <h3 className="text-xl font-bold text-green-900 mb-6 flex items-center">
              <Shield className="mr-2" />
              Conditions Générales-Type - Assurance Responsabilité Civile Décennale
            </h3>
            
            <div className="space-y-6 text-sm">
              {/* Titre I - Dispositions générales */}
              <div className="bg-white p-4 rounded border border-green-200">
                <h4 className="font-bold text-green-800 mb-3">TITRE I - DISPOSITIONS GÉNÉRALES</h4>
                
                <div className="space-y-3">
                  <div>
                    <h5 className="font-semibold text-green-700 mb-2">Article 2 - Définitions</h5>
                    <div className="space-y-2 text-green-600">
                      <p><strong>Assuré :</strong> Personne dont la responsabilité civile décennale peut être engagée (Art. 769 COC)</p>
                      
                      <p><strong>Gros œuvres :</strong> Éléments porteurs concourant à la stabilité :</p>
                      <ul className="ml-4 space-y-1">
                        <li>• Fondations, poteaux, murs porteurs</li>
                        <li>• Planchers, poutres, escaliers</li>
                        <li>• Charpentes, éléments de clos/couvert</li>
                      </ul>
                      
                      <p><strong>Seconds œuvres :</strong> Tous autres éléments :</p>
                      <ul className="ml-4 space-y-1">
                        <li>• Carrelages, faïences incorporés</li>
                        <li>• Canalisations, conduites</li>
                        <li>• Cloisons, huisseries</li>
                        <li>• Équipements (électriques, mécaniques, etc.)</li>
                      </ul>
                      
                      <p><strong>Matériau/Méthode nouveau :</strong></p>
                      <ul className="ml-4 space-y-1">
                        <li>• Non utilisé 5 ans au Maroc</li>
                        <li>• {'<'} 50 projets réalisés au Maroc</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Titre II - Les garanties */}
              <div className="bg-white p-4 rounded border border-green-200">
                <h4 className="font-bold text-green-800 mb-3">TITRE II - LES GARANTIES DU CONTRAT</h4>
                
                <div className="space-y-4">
                  <div>
                    <p><strong>Article 3 - Objet :</strong> Responsabilité civile décennale (Art. 769 COC) + frais démolition/déblaiement</p>
                  </div>
                  
                  <div>
                    <p><strong>Article 4 - Exclusions (14 exclusions) :</strong></p>
                    <ul className="ml-4 space-y-1 text-green-600">
                      <li>1. Faute intentionnelle ou dolosive</li>
                      <li>2. Guerre, émeutes, terrorisme</li>
                      <li>3. Non-respect réserves bureau de contrôle</li>
                      <li>4. Dommages seconds œuvres (sauf écroulement/danger évident)</li>
                      <li>5. Incendie/explosion (sauf conséquence sinistre couvert)</li>
                      <li>6. Événements naturels</li>
                      <li>7. Risques atomiques</li>
                      <li>8. Défaut d'entretien, usage anormal</li>
                      <li>9. Dommages immatériels</li>
                      <li>10. Engagement contractuel excédant responsabilité légale</li>
                      <li>11. Économie abusive (sauf si RC décennale engagée)</li>
                      <li>12. Travaux modification/surélévation</li>
                      <li>13. Mouvements sol/exploitations minières</li>
                      <li>14. Matériaux/méthodes nouveaux (charge preuve assureur)</li>
                    </ul>
                  </div>
                  
                  <div>
                    <p><strong>Article 6 - Limites de garantie :</strong></p>
                    <ul className="ml-4 space-y-1 text-green-600">
                      <li>• Si travaux {'<'} 500M DH : plafond = montant travaux</li>
                      <li>• Si travaux ≥ 500M DH : plafond = 500M DH</li>
                      <li>• Multi-ouvrages : max 1 milliard DH</li>
                      <li>• Démolition/déblaiement : min 1/10 montant travaux</li>
                    </ul>
                  </div>
                  
                  <div>
                    <p><strong>Article 7 - Franchise :</strong></p>
                    <ul className="ml-4 space-y-1 text-green-600">
                      <li>• 7% dommages OU montant forfaitaire (max des deux)</li>
                      <li>• Forfaitaire max : 50 000 DH (travaux {'<'} 500M) ou 100 000 DH (≥500M)</li>
                      <li>• Non opposable aux bénéficiaires</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Titre III - Fonctionnement */}
              <div className="bg-white p-4 rounded border border-green-200">
                <h4 className="font-bold text-green-800 mb-3">TITRE III - FONCTIONNEMENT DU CONTRAT</h4>
                
                <div className="space-y-3 text-green-600">
                  <div>
                    <p><strong>Article 8 - Durée et date d'effet :</strong></p>
                    <ul className="ml-4 space-y-1">
                      <li>• Durée : 10 ans à partir de la réception</li>
                      <li>• Si souscrit avant réception : effet = date réception</li>
                      <li>• Si souscrit après réception : effet = date souscription</li>
                      <li>• Maintien obligatoire pendant toute la durée</li>
                    </ul>
                  </div>
                  
                  <div>
                    <p><strong>Article 11 - Contrôle technique :</strong></p>
                    <ul className="ml-4 space-y-1">
                      <li>• Examen plans, cahier des charges</li>
                      <li>• Étude sol, fondations</li>
                      <li>• Contrôle exécution</li>
                      <li>• Documents requis : rapport initial, rapport final, autres rapports</li>
                    </ul>
                  </div>
                  
                  <div>
                    <p><strong>Article 12 - Obligations de déclaration :</strong></p>
                    <ul className="ml-4 space-y-1">
                      <li>• À la souscription : plans architecte + béton armé + étude sol + rapport contrôle</li>
                      <li>• Achèvement : 30 jours</li>
                      <li>• Réception : 30 jours + PV</li>
                      <li>• Montant définitif : 90 jours après réception</li>
                      <li>• Défaut déclaration réception : résiliation possible après mise en demeure</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Titre IV - Sinistres */}
              <div className="bg-white p-4 rounded border border-green-200">
                <h4 className="font-bold text-green-800 mb-3">TITRE IV - DÉCLARATION ET RÈGLEMENT DES SINISTRES</h4>
                
                <div className="space-y-3 text-green-600">
                  <div>
                    <p><strong>Article 14 - Obligations :</strong></p>
                    <ul className="ml-4 space-y-1">
                      <li>• Déclaration : 5 jours</li>
                      <li>• Transmission documents : 5 jours</li>
                      <li>• Déchéance non opposable aux bénéficiaires</li>
                    </ul>
                  </div>
                  
                  <div>
                    <p><strong>Article 16 - Paiement :</strong> 30 jours après accord amiable</p>
                  </div>
                  
                  <div>
                    <p><strong>Article 18 - Règle proportionnelle spéciale :</strong></p>
                    <div className="bg-gray-100 p-3 rounded font-mono text-xs">
                      Si Sn ≤ MT × (1+0.05)ⁿ → Règlement intégral Sn<br/>
                      Sinon → Règlement = MT × (1+0.05)ⁿ<br/><br/>
                      n = année sinistre (0-10)<br/>
                      MT = montant travaux réception<br/>
                      Sn = coût reconstruction année n
                    </div>
                  </div>
                </div>
              </div>

              {/* Titre V - Prescription */}
              <div className="bg-white p-4 rounded border border-green-200">
                <h4 className="font-bold text-green-800 mb-3">TITRE V - PRESCRIPTION</h4>
                <p className="text-green-600"><strong>Article 19 :</strong> 2 ans à compter de l'événement</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderExclusions = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          <XCircle className="mr-3 text-red-600" />
          Exclusions et Limitations
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Exclusions générales */}
          <div className="bg-red-50 p-6 rounded-lg">
            <h3 className="text-lg font-bold text-red-900 mb-4">Exclusions Générales (Art. 157-19)</h3>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-red-800 mb-2">Ouvrages exclus pour TRC et RCD :</h4>
                <ul className="text-sm text-red-700 space-y-1">
                  <li>✗ Ouvrages pour compte État/Collectivités</li>
                  <li>✗ Ouvrages maritimes, fluviaux, lacustres</li>
                  <li>✗ Équipements d'infrastructure</li>
                  <li>✗ Ouvrages d'art (ponts, barrages, etc.)</li>
                  <li>✗ Infrastructures (routes, aéroports, etc.)</li>
                  <li>✗ Ouvrages de transport d'énergie</li>
                  <li>✗ Modifications d'existant</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-red-800 mb-2">Exclusions spécifiques RCD :</h4>
                <ul className="text-sm text-red-700 space-y-1">
                  <li>✗ Structures non conformes (hors béton/acier/maçonnerie)</li>
                  <li>✗ Silos</li>
                  <li>✗ Stations d'épuration</li>
                  <li>✗ Éoliennes</li>
                  <li>✗ Usines chimiques/pétrochimiques</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Sanctions */}
          <div className="bg-orange-50 p-6 rounded-lg">
            <h3 className="text-lg font-bold text-orange-900 mb-4">Sanctions Pénales</h3>
            
            <div className="space-y-4">
              <div className="bg-white p-4 rounded border border-orange-200">
                <h4 className="font-semibold text-orange-800 mb-2">TRC - Maître d'ouvrage (Art. 157-9)</h4>
                <p className="text-sm text-orange-700">
                  <strong>Amende :</strong> 6 DH × nombre de m² de superficie couverte<br/>
                  <em>Une seule fois par chantier</em>
                </p>
              </div>

              <div className="bg-white p-4 rounded border border-orange-200">
                <h4 className="font-semibold text-orange-800 mb-2">TRC - Autres assujettis (Art. 157-9)</h4>
                <p className="text-sm text-orange-700">
                  <strong>Amende :</strong> 5 000 à 100 000 DH<br/>
                  <em>Une seule fois par personne et par chantier</em>
                </p>
              </div>

              <div className="bg-white p-4 rounded border border-orange-200">
                <h4 className="font-semibold text-orange-800 mb-2">RCD (Art. 157-16)</h4>
                <p className="text-sm text-orange-700">
                  <strong>Amende :</strong> 10 000 à 100 000 DH<br/>
                  <em>Une seule fois par personne et par ouvrage</em>
                </p>
              </div>

              <div className="bg-white p-4 rounded border border-orange-200">
                <h4 className="font-semibold text-orange-800 mb-2">Défaut d'attestation (Art. 157-23)</h4>
                <p className="text-sm text-orange-700">
                  <strong>Amende :</strong> 500 à 1 000 DH<br/>
                  <em>Pour le maître d'ouvrage</em>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Clauses importantes */}
        <div className="mt-8 bg-yellow-50 p-6 rounded-lg">
          <h3 className="text-lg font-bold text-yellow-900 mb-4 flex items-center">
            <AlertTriangle className="mr-2" />
            Clauses Importantes à Retenir
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-yellow-800 mb-2">Durée des contrats</h4>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• <strong>TRC :</strong> Durée du chantier (Art. 157-8)</li>
                <li>• <strong>RCD :</strong> Maintien 10 ans (Art. 157-13)</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-yellow-800 mb-2">Déchéances (Art. 157-20)</h4>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• Non opposables aux tiers</li>
                <li>• Sauf suspension pour non-paiement prime</li>
                <li>• Recours possible contre l'assuré</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-yellow-800 mb-2">Obligations assureurs (Art. 157-24)</h4>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• Obligation de garantir les risques</li>
                <li>• Recours possible à l'Autorité en cas de refus (Art. 157-25)</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-yellow-800 mb-2">Notification résiliation (Art. 157-8, 157-13)</h4>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• Lettre recommandée à l'Administration</li>
                <li>• Dans les 30 jours</li>
                <li>• Pour vérification obligation</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderGlossaire = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          <HelpCircle className="mr-3 text-purple-600" />
          Glossaire et Références
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h3 className="text-lg font-bold text-purple-900 mb-4">Définitions Clés</h3>
            
            <div className="space-y-4">
              <div className="bg-purple-50 p-4 rounded-lg">
                <h4 className="font-semibold text-purple-800 mb-2">Maître de l'ouvrage</h4>
                <p className="text-sm text-purple-700">
                  Personne physique ou morale pour le compte de laquelle les travaux sont exécutés. 
                  Propriétaire de l'ouvrage à construire.
                </p>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg">
                <h4 className="font-semibold text-purple-800 mb-2">Contrat de louage d'ouvrage</h4>
                <p className="text-sm text-purple-700">
                  Contrat par lequel une personne s'engage à exécuter un ouvrage moyennant un prix 
                  (Art. 723 du COC). Inclut les contrats d'entreprise.
                </p>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg">
                <h4 className="font-semibold text-purple-800 mb-2">Responsabilité décennale</h4>
                <p className="text-sm text-purple-700">
                  Responsabilité des constructeurs pendant 10 ans pour les vices compromettant 
                  la solidité ou l'habitabilité (Art. 769 COC).
                </p>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg">
                <h4 className="font-semibold text-purple-800 mb-2">Superficie couverte</h4>
                <p className="text-sm text-purple-700">
                  Surface au sol occupée par la construction, déterminée par le permis de construire.
                </p>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg">
                <h4 className="font-semibold text-purple-800 mb-2">Étude de mitoyenneté</h4>
                <p className="text-sm text-purple-700">
                  Étude technique obligatoire pour constructions ≥5 étages avec sous-sol plus profond 
                  que les ouvrages mitoyens.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-purple-900 mb-4">Références Légales</h3>
            
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-800 mb-2">Textes de base</h4>
                <ul className="text-sm text-gray-700 space-y-2">
                  <li>• <strong>Loi 59-13</strong> du 25 août 2016 (Articles 157-1 à 157-25)</li>
                  <li>• <strong>Code des obligations et contrats</strong> - Article 769 (responsabilité décennale)</li>
                  <li>• <strong>Code des assurances</strong> - Titre IV Assurances Construction</li>
                </ul>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-800 mb-2">Autorité compétente</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• <strong>ACAPS</strong> (Autorité de Contrôle des Assurances et de la Prévoyance Sociale)</li>
                  <li>• Propose les textes d'application</li>
                  <li>• Recours en cas de refus d'assurance</li>
                </ul>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-800 mb-2">Administration compétente</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• <strong>Ministère des Finances</strong></li>
                  <li>• Fixe les conditions de franchise</li>
                  <li>• Reçoit les notifications de résiliation</li>
                </ul>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-800 mb-2">Contrôles</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• <strong>Agents d'urbanisme</strong> - Contrôle des attestations</li>
                  <li>• <strong>Président conseil communal</strong> - PV pour permis d'habiter</li>
                  <li>• <strong>Procureur du Roi</strong> - Poursuites pénales</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ rapide */}
        <div className="mt-8 bg-blue-50 p-6 rounded-lg">
          <h3 className="text-lg font-bold text-blue-900 mb-4">Questions Fréquentes</h3>
          
          <div className="space-y-4">
            <div className="bg-white p-4 rounded border border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-2">Un immeuble de 3 étages et 900 m² est-il assujetti ?</h4>
              <p className="text-sm text-blue-700">
                <strong>Oui</strong> - Habitation avec superficie {'>'} 800 m² (Art. 157-18, 1°)
              </p>
            </div>

            <div className="bg-white p-4 rounded border border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-2">Une villa de 2 étages et 600 m² ?</h4>
              <p className="text-sm text-blue-700">
                <strong>Non</strong> - Ne dépasse pas les seuils (≤3 étages ET ≤800 m²)
              </p>
            </div>

            <div className="bg-white p-4 rounded border border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-2">Un bureau de 500 m² ?</h4>
              <p className="text-sm text-blue-700">
                <strong>Oui</strong> - Usage bureau avec superficie {'>'} 400 m² (Art. 157-18, 4°)
              </p>
            </div>

            <div className="bg-white p-4 rounded border border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-2">Le maître d'ouvrage peut-il assurer pour ses entrepreneurs ?</h4>
              <p className="text-sm text-blue-700">
                <strong>Oui</strong> - Avec recours en remboursement de prime (Art. 157-21)
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'evaluateur', label: 'Évaluateur', icon: Calculator },
    { id: 'guides', label: 'Guides', icon: BookOpen },
    { id: 'conditions', label: 'Conditions générales', icon: FileText },
    { id: 'exclusions', label: 'Exclusions', icon: XCircle },
    { id: 'glossaire', label: 'Glossaire', icon: HelpCircle }
  ];

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 h-16">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <FileText className="text-white" size={24} />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl font-bold text-gray-900 truncate">Loi 59-13 - Assurance Construction</h1>
                <p className="text-sm text-gray-600">Outil pédagogique pour gestionnaires</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-1 sm:space-y-0 sm:space-x-4 text-xs sm:text-sm text-gray-600 w-full sm:w-auto">
              <div className="flex items-center space-x-2">
                <Users size={16} />
                <span className="whitespace-nowrap">Équipe Assurance</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white shadow-sm sticky top-[64px] z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex overflow-x-auto scrollbar-hide">
            {tabs.map(tab => (
              <TabButton
                key={tab.id}
                id={tab.id}
                icon={tab.icon}
                label={tab.label}
                isActive={activeTab === tab.id}
                onClick={setActiveTab}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'evaluateur' && renderEvaluateur()}
        {activeTab === 'guides' && renderGuides()}
        {activeTab === 'conditions' && renderConditionsGenerales()}
        {activeTab === 'exclusions' && renderExclusions()}
        {activeTab === 'glossaire' && renderGlossaire()}
      </div>

      {/* Footer */}
      <div className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-600">
            <p>Outil basé sur la Loi 59-13 du 25 août 2016 - Code des Assurances (Articles 157-1 à 157-25)</p>
            <p className="mt-1">Pour usage interne - Équipe Gestion des Assurances Construction</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;