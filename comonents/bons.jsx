import { useState, useEffect } from 'react';
import { Receipt, Hash, Tag, Calendar, Plus, TrendingUp, List, Filter, Settings, DollarSign, Wallet, Users, Building2, ChevronDown } from 'lucide-react';

function Bons() {
  const formatNumber = (number) => {
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(number);
  };

  const [operationType, setOperationType] = useState('bon');
  const [bonNumber, setBonNumber] = useState('');
  const [purchaseType, setPurchaseType] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [bonValue, setBonValue] = useState('');
  const [versement, setVersement] = useState('');
  const [description, setDescription] = useState('');
  const [fournisseurId, setFournisseurId] = useState('');
  const [bons, setBons] = useState([]);
  const [filteredBons, setFilteredBons] = useState([]);
  const [totalStats, setTotalStats] = useState({ totalBons: 0, totalVerse: 0, totalReste: 0 });
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [periodFilter, setPeriodFilter] = useState('all');
  
  const [searchType, setSearchType] = useState('fournisseur');
  const [selectedFournisseur, setSelectedFournisseur] = useState('');
  const [selectedType, setSelectedType] = useState('');
  
  const [purchaseTypes, setPurchaseTypes] = useState([]);
  const [showTypeManager, setShowTypeManager] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeIcon, setNewTypeIcon] = useState('📦');

  const [fournisseurs, setFournisseurs] = useState([]);
  const [showFournisseurManager, setShowFournisseurManager] = useState(false);
  const [newFournisseurName, setNewFournisseurName] = useState('');

  const API_URL = 'https://backend-gestion-shkd.onrender.com/api';

  const periodFilters = [
    { value: 'today', label: "Aujourd'hui", icon: '📅' },
    { value:  'week', label: 'Cette semaine', icon: '📆' },
    { value: 'month', label: 'Ce mois', icon: '📊' },
    { value: 'all', label: 'Tout', icon: '🗂️' }
  ];

  const iconOptions = ['📦', '🚗', '📄', '✨', '🏭', '🔧', '💡', '🏢', '📱', '🖥️', '🍔', '⚡','🏗️','🚛'];

  useEffect(() => {
    fetchPurchaseTypes();
    fetchFournisseurs();
    fetchBons();
    fetchTotal();
  }, []);

  useEffect(() => {
    filterBonsByPeriod();
  }, [bons, periodFilter, selectedFournisseur, selectedType, searchType]);

  const fetchPurchaseTypes = async () => {
    try {
      const response = await fetch(`${API_URL}/purchase-types`);
      const data = await response.json();
      console.log('Types chargés:', data);
      setPurchaseTypes(data);
      if (data.length > 0 && ! purchaseType) {
        setPurchaseType(data[0]. name);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des types:', error);
    }
  };

  const fetchFournisseurs = async () => {
    try {
      const response = await fetch(`${API_URL}/fournisseurs`);
      const data = await response.json();
      console.log('Fournisseurs chargés:', data);
      setFournisseurs(data);
    } catch (error) {
      console.error('Erreur lors du chargement des fournisseurs:', error);
    }
  };

  const handleAddFournisseur = async () => {
    if (!newFournisseurName.trim()) {
      alert('Veuillez entrer un nom de fournisseur');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/fournisseurs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom: newFournisseurName. trim() })
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Fournisseur ajouté:', result);
        alert('Fournisseur ajouté avec succès! ');
        setNewFournisseurName('');
        await fetchFournisseurs();
      } else {
        const error = await response.json();
        alert(`Erreur: ${error.error}`);
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de l\'ajout du fournisseur');
    }
  };

  const filterBonsByPeriod = () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    let filtered = [... bons];

    if (periodFilter === 'today') {
      filtered = filtered.filter(bon => {
        const bonDate = new Date(bon.date);
        const bonDay = new Date(bonDate.getFullYear(), bonDate.getMonth(), bonDate.getDate());
        return bonDay. getTime() === today.getTime();
      });
    } else if (periodFilter === 'week') {
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);
      
      filtered = filtered.filter(bon => {
        const bonDate = new Date(bon.date);
        return bonDate >= weekAgo && bonDate <= now;
      });
    } else if (periodFilter === 'month') {
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      
      filtered = filtered.filter(bon => {
        const bonDate = new Date(bon.date);
        return bonDate >= monthStart && bonDate <= now;
      });
    }

    if (searchType === 'fournisseur' && selectedFournisseur) {
      filtered = filtered.filter(bon => bon.fournisseurId === selectedFournisseur);
    } else if (searchType === 'type' && selectedType) {
      filtered = filtered.filter(bon => bon.purchaseType === selectedType);
    }

    setFilteredBons(filtered);
  };

  const fetchBons = async () => {
    try {
      const response = await fetch(`${API_URL}/bons`);
      const data = await response.json();
      console.log('Bons chargés:', data);
      setBons(data);
    } catch (error) {
      console.error('Erreur lors du chargement des bons:', error);
    }
  };

  const fetchTotal = async () => {
    try {
      const bonsResponse = await fetch(`${API_URL}/bons/total`);
      const bonsData = await bonsResponse.json();
      
      const paiementsResponse = await fetch(`${API_URL}/paiements`);
      const paiementsData = await paiementsResponse.json();
      
      const totalPaiementsDirects = paiementsData. reduce((sum, paiement) => {
        return sum + (paiement.montant || 0);
      }, 0);
      
      const fourResponse = await fetch(`${API_URL}/fournisseurs`);
      const fourData = await fourResponse.json();
      
      const totalResteFournisseurs = fourData.reduce((sum, fournisseur) => {
        return sum + (fournisseur.totalReste || 0);
      }, 0);
      
      const totalVerseGlobal = bonsData.totalVerse + totalPaiementsDirects;
      
      console.log('📊 Statistiques globales: ');
      console.log('  - Total Bons:', bonsData.totalBons);
      console.log('  - Versements Bons:', bonsData.totalVerse);
      console.log('  - Paiements Directs:', totalPaiementsDirects);
      console.log('  - Total Versé Global:', totalVerseGlobal);
      console.log('  - Total Reste Fournisseurs:', totalResteFournisseurs);
      
      setTotalStats({
        totalBons: bonsData. totalBons,
        totalVerse: totalVerseGlobal,
        totalReste: totalResteFournisseurs
      });
    } catch (error) {
      console.error('Erreur lors du chargement du total:', error);
    }
  };

  const handleAddType = async () => {
    if (!newTypeName.trim()) {
      alert('Veuillez entrer un nom de type');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/purchase-types`, {
        method: 'POST',
        headers:  { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newTypeName. trim(),
          icon: newTypeIcon
        })
      });

      if (response.ok) {
        const result = await response. json();
        console.log('Type ajouté:', result);
        alert('Type ajouté avec succès!');
        setNewTypeName('');
        setNewTypeIcon('📦');
        await fetchPurchaseTypes();
      } else {
        const error = await response.json();
        alert(`Erreur: ${error.error}`);
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de l\'ajout du type');
    }
  };

  const handleSubmit = async () => {
    if (operationType === 'bon') {
      if (!bonNumber || !bonValue || !date || !purchaseType) {
        alert('Veuillez remplir tous les champs obligatoires');
        return;
      }

      const bonVal = parseFloat(bonValue);
      const vers = parseFloat(versement || 0);

      if (vers > bonVal) {
        alert('Le versement ne peut pas dépasser la valeur du bon');
        return;
      }

      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/bons`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bonNumber,
            purchaseType,
            date,
            bonValue: bonVal,
            versement: vers,
            description,
            fournisseurId:  fournisseurId || ''
          })
        });

        const result = await response.json();

        if (response.ok) {
          const reste = bonVal - vers;
          const fournisseurName = fournisseurs.find(f => f.id === fournisseurId)?.nom || 'Aucun';
          alert(`Bon n°${bonNumber} ajouté avec succès!\nType: ${purchaseType}\nFournisseur: ${fournisseurName}\nValeur: ${formatNumber(bonVal)} DA\nVersé: ${formatNumber(vers)} DA\nReste: ${formatNumber(reste)} DA`);

          resetForm();
          await fetchBons();
          await fetchFournisseurs();
          await fetchTotal();
        } else {
          alert(`Erreur: ${result.error}`);
        }
      } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur lors de l\'ajout du bon');
      } finally {
        setLoading(false);
      }
    } else {
      if (!bonValue || !date || !fournisseurId) {
        alert('Veuillez remplir tous les champs obligatoires (fournisseur, montant, date)');
        return;
      }

      const montant = parseFloat(bonValue);

      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/paiements`, {
          method: 'POST',
          headers:  { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fournisseurId,
            montant,
            date,
            description
          })
        });

        const result = await response.json();

        if (response.ok) {
          const fournisseurName = fournisseurs.find(f => f. id === fournisseurId)?.nom || 'Inconnu';
          alert(`Paiement effectué avec succès!\nFournisseur: ${fournisseurName}\nMontant: ${formatNumber(montant)} DA`);

          resetForm();
          await fetchBons();
          await fetchFournisseurs();
          await fetchTotal();
        } else {
          alert(`Erreur: ${result.error}`);
        }
      } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur lors de l\'ajout du paiement');
      } finally {
        setLoading(false);
      }
    }
  };

  const resetForm = () => {
    setBonNumber('');
    setPurchaseType(purchaseTypes[0]?.name || '');
    setDate(new Date().toISOString().split('T')[0]);
    setBonValue('');
    setVersement('');
    setDescription('');
    setFournisseurId('');
  };

  const getTypeIcon = (typeName) => {
    const type = purchaseTypes.find(t => t.name === typeName);
    return type?. icon || '📋';
  };

  const getFournisseurName = (fournisseurId) => {
    if (!fournisseurId) return 'Aucun';
    const fournisseur = fournisseurs. find(f => f.id === fournisseurId);
    return fournisseur?.nom || 'Aucun';
  };

  const calculateFilteredTotal = () => {
    const totalBons = filteredBons.reduce((sum, bon) => sum + bon.bonValue, 0);
    return totalBons;
  };

  const calculateRealStats = () => {
    if (searchType === 'fournisseur' && selectedFournisseur) {
      const fournisseur = fournisseurs.find(f => f.id === selectedFournisseur);
      return fournisseur ?  {
        totalBons: fournisseur.totalBons,
        totalVerse: fournisseur.totalVerse,
        totalReste: fournisseur.totalReste
      } : { totalBons: 0, totalVerse: 0, totalReste: 0 };
    } else if (searchType === 'type' && selectedType) {
      const fournisseursWithType = new Set(
        filteredBons.map(bon => bon.fournisseurId).filter(id => id)
      );
      
      let totalBons = 0, totalVerse = 0, totalReste = 0;
      fournisseursWithType.forEach(fourId => {
        const four = fournisseurs.find(f => f.id === fourId);
        if (four) {
          totalBons += four.totalBons;
          totalVerse += four. totalVerse;
          totalReste += four.totalReste;
        }
      });
      
      return { totalBons, totalVerse, totalReste };
    }
    
    return { totalBons: 0, totalVerse: 0, totalReste: 0 };
  };

  const filteredTotalBons = calculateFilteredTotal();
  const realStats = calculateRealStats();
  const selectedFournisseurData = fournisseurs.find(f => f.id === selectedFournisseur);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-3 sm:p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Layout:  colonne sur mobile, 2 colonnes (2/3 - 1/3) sur desktop */}
        <div className="flex flex-col lg:grid lg:grid-cols-3 gap-4 sm:gap-6">

          {/* Formulaire d'ajout */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl sm:shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 sm:p-6 text-white">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="bg-opacity-20 p-2 rounded-full flex-shrink-0">
                      {operationType === 'bon' ? <Receipt className="w-5 h-5 sm:w-6 sm: h-6" /> : <Wallet className="w-5 h-5 sm:w-6 sm:h-6" />}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-lg sm:text-xl md:text-2xl font-bold">
                        {operationType === 'bon' ? 'Nouveau Bon' : 'Paiement Fournisseur'}
                      </h2>
                      <p className="text-indigo-100 text-xs sm:text-sm">
                        {operationType === 'bon' ? 'Enregistrez vos bons d\'achat' : 'Effectuez un paiement global'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 justify-end sm:justify-start">
                    <button
                      onClick={() => setShowFournisseurManager(! showFournisseurManager)}
                      className="bg-opacity-20 p-2 rounded-lg hover:bg-opacity-30 transition-all"
                      title="Gérer les fournisseurs"
                    >
                      <Building2 className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                    <button
                      onClick={() => setShowTypeManager(!showTypeManager)}
                      className="bg-opacity-20 p-2 rounded-lg hover:bg-opacity-30 transition-all"
                      title="Gérer les types"
                    >
                      <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                  </div>
                </div>
              </div>

              {showFournisseurManager && (
                <div className="p-4 sm:p-6 bg-blue-50 border-b border-blue-200">
                  <h3 className="font-bold text-blue-900 mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
                    <Building2 className="w-4 h-4 sm:w-5 sm:h-5" />
                    Gérer les Fournisseurs
                  </h3>
                  
                  <div className="flex flex-col sm:flex-row gap-2 mb-3 sm:mb-4">
                    <input
                      type="text"
                      value={newFournisseurName}
                      onChange={(e) => setNewFournisseurName(e. target.value)}
                      placeholder="Nom du fournisseur"
                      className="flex-1 px-3 py-2 border-2 border-blue-200 rounded-lg focus:border-blue-500 outline-none text-sm"
                    />
                    <button
                      onClick={handleAddFournisseur}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-2 text-sm"
                    >
                      <Plus className="w-4 h-4 sm:w-5 sm: h-5" />
                      Ajouter
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm: grid-cols-2 gap-2">
                    {fournisseurs.length === 0 ? (
                      <p className="text-xs sm:text-sm text-gray-500 col-span-2 text-center py-4">
                        Aucun fournisseur pour le moment
                      </p>
                    ) : (
                      fournisseurs.map((fournisseur) => (
                        <div key={fournisseur.id} className="bg-white p-2. 5 sm:p-3 rounded-lg border border-blue-200">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-3. 5 h-3.5 sm:w-4 sm: h-4 text-blue-600 flex-shrink-0" />
                            <span className="font-medium text-xs sm:text-sm truncate">{fournisseur. nom}</span>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            ID: {fournisseur.id} | Dette: {formatNumber(fournisseur.totalReste || 0)} DA
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {showTypeManager && (
                <div className="p-4 sm:p-6 bg-purple-50 border-b border-purple-200">
                  <h3 className="font-bold text-purple-900 mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
                    <Tag className="w-4 h-4 sm:w-5 sm:h-5" />
                    Gérer les Types d'Achat
                  </h3>
                  
                  <div className="grid grid-cols-1 sm: grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
                    <div>
                      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Nom du type</label>
                      <input
                        type="text"
                        value={newTypeName}
                        onChange={(e) => setNewTypeName(e.target.value)}
                        placeholder="Ex: Électricité"
                        className="w-full px-3 py-2 border-2 border-purple-200 rounded-lg focus:border-purple-500 outline-none text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Icône</label>
                      <div className="flex gap-2">
                        <select
                          value={newTypeIcon}
                          onChange={(e) => setNewTypeIcon(e. target.value)}
                          className="flex-1 px-3 py-2 border-2 border-purple-200 rounded-lg focus:border-purple-500 outline-none text-sm"
                        >
                          {iconOptions.map(icon => (
                            <option key={icon} value={icon}>{icon}</option>
                          ))}
                        </select>
                        <button
                          onClick={handleAddType}
                          className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-all"
                        >
                          <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {purchaseTypes.length === 0 ? (
                      <p className="text-xs sm:text-sm text-gray-500 col-span-3 text-center py-4">
                        Aucun type pour le moment
                      </p>
                    ) : (
                      purchaseTypes.map((type) => (
                        <div key={type.name} className="bg-white p-2 rounded-lg border border-purple-200 text-xs sm:text-sm">
                          <div className="flex items-center gap-1">
                            <span className="mr-1">{type.icon}</span>
                            <span className="font-medium truncate">{type.name}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  <button
                    onClick={() => setOperationType('bon')}
                    className={`p-2.5 sm:p-3 rounded-lg sm:rounded-xl font-semibold text-xs sm:text-sm transition-all ${
                      operationType === 'bon'
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Receipt className="w-4 h-4 sm:w-5 sm:h-5 inline mr-1 sm:mr-2" />
                    Bon d'achat
                  </button>
                  <button
                    onClick={() => setOperationType('paiement')}
                    className={`p-2.5 sm:p-3 rounded-lg sm:rounded-xl font-semibold text-xs sm:text-sm transition-all ${
                      operationType === 'paiement'
                        ?  'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Wallet className="w-4 h-4 sm:w-5 sm:h-5 inline mr-1 sm:mr-2" />
                    Paiement
                  </button>
                </div>

                {operationType === 'bon' && (
                  <div className="grid grid-cols-1 sm: grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-2">
                      <label className="block text-xs sm:text-sm font-semibold text-gray-700">
                        Numéro de bon <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Hash className="absolute left-3 top-2.5 sm:top-3 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                        <input
                          type="text"
                          value={bonNumber}
                          onChange={(e) => setBonNumber(e.target.value)}
                          placeholder="BON-2024-001"
                          disabled={loading}
                          className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all text-sm disabled:opacity-50"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs sm:text-sm font-semibold text-gray-700">
                        Type d'achat <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Tag className="absolute left-3 top-2.5 sm:top-3 w-4 h-4 sm:w-5 sm:h-5 text-gray-400 z-10" />
                        <select
                          value={purchaseType}
                          onChange={(e) => setPurchaseType(e.target.value)}
                          disabled={loading}
                          className="w-full pl-9 sm:pl-10 pr-8 sm:pr-10 py-2 sm:py-2.5 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all appearance-none bg-white text-sm disabled:opacity-50"
                        >
                          {purchaseTypes.map((type) => (
                            <option key={type.name} value={type.name}>
                              {type.icon} {type.name}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-2.5 sm:top-3 w-4 h-4 text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700">
                    Fournisseur {operationType === 'paiement' && <span className="text-red-500">*</span>}
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-2.5 sm:top-3 w-4 h-4 sm:w-5 sm:h-5 text-gray-400 z-10" />
                    <select
                      value={fournisseurId}
                      onChange={(e) => setFournisseurId(e.target.value)}
                      disabled={loading}
                      className="w-full pl-9 sm:pl-10 pr-8 sm:pr-10 py-2 sm: py-2.5 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:border-purple-500 focus:ring-2 focus: ring-purple-200 outline-none transition-all appearance-none bg-white text-sm disabled:opacity-50"
                    >
                      <option value="">Aucun fournisseur</option>
                      {fournisseurs.map((fournisseur) => (
                        <option key={fournisseur.id} value={fournisseur. id}>
                          {fournisseur.nom}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-2.5 sm:top-3 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm: grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-2">
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700">
                      {operationType === 'bon' ?  'Valeur du bon' : 'Montant du paiement'} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Receipt className="absolute left-3 top-2.5 sm:top-3 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                      <input
                        type="number"
                        value={bonValue}
                        onChange={(e) => setBonValue(e.target.value)}
                        placeholder="0.00"
                        step="0.01"
                        disabled={loading}
                        className="w-full pl-9 sm:pl-10 pr-10 sm:pr-12 py-2 sm:py-2.5 border-2 border-gray-200 rounded-lg sm: rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all text-sm disabled:opacity-50"
                      />
                      <span className="absolute right-3 top-2.5 sm:top-3 text-gray-500 font-medium text-xs sm:text-sm">DA</span>
                    </div>
                  </div>

                  {operationType === 'bon' && (
                    <div className="space-y-2">
                      <label className="block text-xs sm:text-sm font-semibold text-gray-700">
                        Versement initial
                      </label>
                      <div className="relative">
                        <Wallet className="absolute left-3 top-2.5 sm:top-3 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                        <input
                          type="number"
                          value={versement}
                          onChange={(e) => setVersement(e.target.value)}
                          placeholder="0.00"
                          step="0.01"
                          disabled={loading}
                          className="w-full pl-9 sm: pl-10 pr-10 sm:pr-12 py-2 sm:py-2.5 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all text-sm disabled:opacity-50"
                        />
                        <span className="absolute right-3 top-2.5 sm:top-3 text-gray-500 font-medium text-xs sm:text-sm">DA</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-xs sm: text-sm font-semibold text-gray-700">
                    Date <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-2.5 sm:top-3 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      disabled={loading}
                      className="w-full pl-9 sm: pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all text-sm disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700">
                    Description (optionnel)
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Ajoutez des détails..."
                    rows="2"
                    disabled={loading}
                    className="w-full px-3 sm:px-4 py-2 sm: py-2.5 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:border-purple-500 focus:ring-2 focus: ring-purple-200 outline-none transition-all text-sm resize-none disabled:opacity-50"
                  />
                </div>

                {bonValue && operationType === 'bon' && (
                  <div className="bg-blue-50 border-2 border-blue-200 rounded-lg sm:rounded-xl p-3 sm:p-4">
                    <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center">
                      <div>
                        <div className="text-xs text-gray-600 mb-1">Valeur</div>
                        <div className="text-base sm:text-lg font-bold text-indigo-600">
                          {formatNumber(parseFloat(bonValue || 0))} DA
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-600 mb-1">Versement</div>
                        <div className="text-base sm:text-lg font-bold text-green-600">
                          {formatNumber(parseFloat(versement || 0))} DA
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-600 mb-1">Reste</div>
                        <div className="text-base sm:text-lg font-bold text-red-600">
                          {formatNumber(parseFloat(bonValue || 0) - parseFloat(versement || 0))} DA
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <button 
                  onClick={handleSubmit}
                  disabled={loading}
                  className={`w-full ${
                    operationType === 'bon'
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600'
                      : 'bg-gradient-to-r from-green-600 to-emerald-600'
                  } text-white py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg sm:rounded-xl font-semibold text-sm sm:text-base shadow-lg hover:shadow-xl transform hover: scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                  {loading ? 'En cours...' : operationType === 'bon' ? 'Ajouter le bon' : 'Effectuer le paiement'}
                </button>
              </div>
            </div>
          </div>

          {/* Colonne droite */}
          <div className="space-y-4 sm:space-y-6">
            {/* Total global */}
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl sm:shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-orange-600 to-red-600 p-3 sm:p-4 text-white">
                <div className="flex items-center justify-center mb-1">
                  <div className="bg-opacity-20 p-2 rounded-full">
                    <TrendingUp className="w-4 h-4 sm:w-5 sm: h-5" />
                  </div>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-center">Total Global</h2>
                <p className="text-xs text-center text-orange-100 mt-1">Tous fournisseurs confondus</p>
              </div>
              
              <div className="p-3 sm:p-4 space-y-2 sm:space-y-3">
                <div className="text-center">
                  <div className="text-xs text-gray-600 mb-1">Valeur totale</div>
                  <div className="text-xl sm:text-2xl font-bold text-indigo-600">
                    {formatNumber(totalStats.totalBons)} DA
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-green-50 p-2 rounded-lg text-center">
                    <div className="text-xs text-gray-600 mb-1">Versé</div>
                    <div className="text-base sm:text-lg font-bold text-green-600">
                      {formatNumber(totalStats. totalVerse)} DA
                    </div>
                    <div className="text-[10px] text-gray-500 mt-1">
                      Bons + Paiements
                    </div>
                  </div>
                  <div className="bg-red-50 p-2 rounded-lg text-center">
                    <div className="text-xs text-gray-600 mb-1">Reste à payer</div>
                    <div className="text-base sm:text-lg font-bold text-red-600">
                      {formatNumber(totalStats.totalReste)} DA
                    </div>
                    <div className="text-[10px] text-gray-500 mt-1">
                      {fournisseurs.filter(f => f.totalReste > 0).length} fournisseur(s)
                    </div>
                  </div>
                </div>
                <p className="text-gray-500 text-center text-xs">
                  {bons. length} bon{bons.length > 1 ? 's' : ''}
                </p>
              </div>
            </div>

            {/* Historique */}
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl sm:shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-3 sm:p-4 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <List className="w-4 h-4 sm:w-5 sm:h-5" />
                    <h3 className="text-base sm: text-lg font-bold">Historique</h3>
                  </div>
                  <button
                    onClick={() => setShowHistory(!showHistory)}
                    className="text-xs sm:text-sm bg-opacity-20 px-2 sm:px-3 py-1 rounded-lg hover:bg-opacity-30 transition-all"
                  >
                    {showHistory ? 'Masquer' : 'Afficher'}
                  </button>
                </div>
              </div>

              {showHistory && (
                <>
                  <div className="p-3 sm:p-4 bg-gray-50 border-b space-y-2 sm:space-y-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSearchType('fournisseur');
                          setSelectedType('');
                        }}
                        className={`flex-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs font-medium transition-all ${
                          searchType === 'fournisseur'
                            ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md'
                            : 'bg-white text-gray-600 hover:bg-gray-100 border'
                        }`}
                      >
                        <Building2 className="w-3. 5 h-3.5 sm:w-4 sm: h-4 inline mr-1" />
                        Fournisseur
                      </button>
                      <button
                        onClick={() => {
                          setSearchType('type');
                          setSelectedFournisseur('');
                        }}
                        className={`flex-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs font-medium transition-all ${
                          searchType === 'type'
                            ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md'
                            : 'bg-white text-gray-600 hover:bg-gray-100 border'
                        }`}
                      >
                        <Tag className="w-3.5 h-3.5 sm:w-4 sm:h-4 inline mr-1" />
                        Type
                      </button>
                    </div>

                    <div className="relative">
                      <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
                      {searchType === 'fournisseur' ? (
                        <select
                          value={selectedFournisseur}
                          onChange={(e) => setSelectedFournisseur(e.target.value)}
                          className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none text-xs sm:text-sm appearance-none bg-white"
                        >
                          <option value="">Tous les fournisseurs</option>
                          {fournisseurs.map((fournisseur) => (
                            <option key={fournisseur.id} value={fournisseur.id}>
                              {fournisseur.nom}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <select
                          value={selectedType}
                          onChange={(e) => setSelectedType(e.target. value)}
                          className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none text-xs sm:text-sm appearance-none bg-white"
                        >
                          <option value="">Tous les types</option>
                          {purchaseTypes.map((type) => (
                            <option key={type.name} value={type.name}>
                              {type.icon} {type.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    {(selectedFournisseur || selectedType) && (
                      <div className="bg-gradient-to-r from-cyan-50 to-blue-50 border-2 border-cyan-200 rounded-lg p-2. 5 sm:p-3">
                        <div className="flex items-center gap-2 mb-2">
                          {searchType === 'fournisseur' ? (
                            <>
                              <Building2 className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-600 flex-shrink-0" />
                              <span className="font-bold text-cyan-900 text-xs sm:text-sm truncate">{selectedFournisseurData?.nom}</span>
                            </>
                          ) : (
                            <>
                              <Tag className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-600 flex-shrink-0" />
                              <span className="font-bold text-cyan-900 text-xs sm:text-sm">
                                {getTypeIcon(selectedType)} {selectedType}
                              </span>
                            </>
                          )}
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-center text-xs">
                          <div>
                            <div className="text-indigo-700 font-bold">{formatNumber(realStats.totalBons)} DA</div>
                            <div className="text-gray-600 text-[10px]">Total bons</div>
                          </div>
                          <div>
                            <div className="text-green-600 font-bold">{formatNumber(realStats.totalVerse)} DA</div>
                            <div className="text-gray-600 text-[10px]">Versé (réel)</div>
                          </div>
                          <div>
                            <div className="text-red-600 font-bold">{formatNumber(realStats. totalReste)} DA</div>
                            <div className="text-gray-600 text-[10px]">Dette réelle</div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      {periodFilters.map((filter) => (
                        <button
                          key={filter.value}
                          onClick={() => setPeriodFilter(filter.value)}
                          className={`px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs font-medium transition-all ${
                            periodFilter === filter. value
                              ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md'
                              : 'bg-white text-gray-600 hover:bg-gray-100 border'
                          }`}
                        >
                          {filter.icon} {filter.label}
                        </button>
                      ))}
                    </div>
                    
                    {periodFilter !== 'all' && (
                      <div className="mt-2 sm:mt-3 p-2.5 sm:p-3 bg-purple-100 rounded-lg text-center">
                        <div className="text-xs text-gray-600 mb-1">Total des bons (période)</div>
                        <div className="text-xl sm:text-2xl font-bold text-indigo-700">{formatNumber(filteredTotalBons)} DA</div>
                        <div className="text-xs text-gray-600 mt-1">
                          ({filteredBons.length} bon{filteredBons.length > 1 ? 's' :  ''})
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-3 sm:p-4 max-h-80 sm:max-h-96 overflow-y-auto">
                    {filteredBons.length === 0 ? (
                      <p className="text-center text-gray-400 py-8 text-xs sm:text-sm">
                        Aucun bon trouvé
                      </p>
                    ) : (
                      <div className="space-y-2 sm:space-y-3">
                        {filteredBons.slice().reverse().map((bon, idx) => (
                          <div key={idx} className="p-2.5 sm:p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg sm:rounded-xl border border-purple-100">
                            <div className="flex justify-between items-start mb-2 gap-2">
                              <div className="flex-1 min-w-0">
                                <div className="font-bold text-indigo-600 text-xs sm:text-sm">
                                  {bon.bonNumber}
                                </div>
                                <div className="text-xs text-gray-600 flex items-center gap-1 mt-1">
                                  <span>{getTypeIcon(bon.purchaseType)}</span>
                                  <span className="truncate">{bon.purchaseType}</span>
                                </div>
                                {bon.fournisseurId && (
                                  <div className="text-xs text-gray-600 flex items-center gap-1 mt-1">
                                    <Building2 className="w-3 h-3 flex-shrink-0" />
                                    <span className="truncate">{getFournisseurName(bon.fournisseurId)}</span>
                                  </div>
                                )}
                              </div>
                              <div className="text-right flex-shrink-0">
                                <div className="text-xs sm:text-sm font-bold text-indigo-600">
                                  {formatNumber(bon.bonValue)} DA
                                </div>
                                <div className="text-xs space-y-0.5 mt-1">
                                  <div className="text-green-600">✅ {formatNumber(bon.versement)} DA</div>
                                  <div className="text-red-600">⏳ {formatNumber(bon. reste)} DA</div>
                                </div>
                              </div>
                            </div>
                            <div className="text-xs text-gray-500">
                              {new Date(bon.date).toLocaleDateString('fr-FR', {
                                day: '2-digit',
                                month: 'long',
                                year: 'numeric'
                              })}
                            </div>
                            {bon.description && (
                              <div className="text-xs text-gray-600 mt-2 italic line-clamp-2">
                                {bon.description}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Bons;