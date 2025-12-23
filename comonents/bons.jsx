import { useState, useEffect } from 'react';
import { Receipt, Hash, Tag, Calendar, Plus, TrendingUp, List, Filter } from 'lucide-react';

function Bons() {
  const formatNumber = (number) => {
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(number);
  };

  const [bonNumber, setBonNumber] = useState('');
  const [purchaseType, setPurchaseType] = useState('transport');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [bons, setBons] = useState([]);
  const [filteredBons, setFilteredBons] = useState([]);
  const [totalBons, setTotalBons] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [periodFilter, setPeriodFilter] = useState('all');

  const API_URL = 'https://backend-gestion-shkd.onrender.com/api';

  const purchaseTypes = [
    { value: 'transport', label: 'Transport', icon: '🚗' },
    { value: 'divers', label: 'Divers', icon: '📦' },
    { value: 'facture', label: 'Facture', icon: '📄' },
    { value: 'autre', label: 'Autre', icon: '✨' }
  ];

  const periodFilters = [
    { value: 'today', label: "Aujourd'hui", icon: '📅' },
    { value: 'week', label: 'Cette semaine', icon: '📆' },
    { value: 'month', label: 'Ce mois', icon: '📊' },
    { value: 'all', label: 'Tout', icon: '🗂️' }
  ];

  useEffect(() => {
    fetchBons();
    fetchTotal();
  }, []);

  useEffect(() => {
    filterBonsByPeriod();
  }, [bons, periodFilter]);

  const filterBonsByPeriod = () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    let filtered = [...bons];

    if (periodFilter === 'today') {
      filtered = bons.filter(bon => {
        const bonDate = new Date(bon.date);
        const bonDay = new Date(bonDate.getFullYear(), bonDate.getMonth(), bonDate.getDate());
        return bonDay.getTime() === today.getTime();
      });
    } else if (periodFilter === 'week') {
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);
      
      filtered = bons.filter(bon => {
        const bonDate = new Date(bon.date);
        return bonDate >= weekAgo && bonDate <= now;
      });
    } else if (periodFilter === 'month') {
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      
      filtered = bons.filter(bon => {
        const bonDate = new Date(bon.date);
        return bonDate >= monthStart && bonDate <= now;
      });
    }

    setFilteredBons(filtered);
  };

  const fetchBons = async () => {
    try {
      const response = await fetch(`${API_URL}/bons`);
      const data = await response.json();
      setBons(data);
    } catch (error) {
      console.error('Erreur lors du chargement des bons:', error);
    }
  };

  const fetchTotal = async () => {
    try {
      const response = await fetch(`${API_URL}/bons/total`);
      const data = await response.json();
      setTotalBons(data.total);
    } catch (error) {
      console.error('Erreur lors du chargement du total:', error);
    }
  };

  const handleSubmit = async () => {
    if (!bonNumber || !amount || !date) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/bons`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bonNumber,
          purchaseType,
          date,
          amount: parseFloat(amount),
          description
        })
      });

      const result = await response.json();

      if (response.ok) {
        const typeLabel = purchaseTypes.find(t => t.value === purchaseType)?.label || purchaseType;
        alert(`Bon n°${bonNumber} ajouté avec succès!\nType: ${typeLabel}\nMontant: ${formatNumber(parseFloat(amount))} DA`);

        setBonNumber('');
        setPurchaseType('transport');
        setDate(new Date().toISOString().split('T')[0]);
        setAmount('');
        setDescription('');

        fetchBons();
        fetchTotal();
      } else {
        alert(`Erreur: ${result.error}`);
      }
    } catch (error) {
      console.error('Erreur lors de l\'ajout du bon:', error);
      alert('Erreur lors de l\'ajout du bon');
    } finally {
      setLoading(false);
    }
  };

  const getTypeLabel = (value) => {
    return purchaseTypes.find(t => t.value === value)?.label || value;
  };

  const getTypeIcon = (value) => {
    return purchaseTypes.find(t => t.value === value)?.icon || '📋';
  };

  const calculateFilteredTotal = () => {
    return filteredBons.reduce((sum, bon) => sum + bon.amount, 0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-4 sm:p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          <div className="w-full">
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 sm:p-8 text-white">
                <div className="flex items-center justify-center mb-3">
                  <div className="bg-white bg-opacity-20 p-2 sm:p-3 rounded-full">
                    <Receipt className="w-6 h-6 sm:w-8 sm:h-8" />
                  </div>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-center">Nouveau Bon</h2>
                <p className="text-indigo-100 text-center mt-2 text-sm sm:text-base">Enregistrez vos bons d'achat</p>
              </div>

              <div className="p-6 sm:p-8 space-y-5 sm:space-y-6">
                <div className="space-y-2">
                  <label htmlFor="bonNumber" className="block text-sm font-semibold text-gray-700">
                    Numéro de bon <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                      <Hash className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      id="bonNumber"
                      value={bonNumber}
                      onChange={(e) => setBonNumber(e.target.value)}
                      placeholder="Ex: BON-2024-001"
                      disabled={loading}
                      className="w-full pl-10 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all text-base sm:text-lg disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="purchaseType" className="block text-sm font-semibold text-gray-700">
                    Type d'achat
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                      <Tag className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                    </div>
                    <select
                      id="purchaseType"
                      value={purchaseType}
                      onChange={(e) => setPurchaseType(e.target.value)}
                      disabled={loading}
                      className="w-full pl-10 sm:pl-12 pr-10 py-2.5 sm:py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all text-base sm:text-lg appearance-none bg-white disabled:opacity-50"
                    >
                      {purchaseTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.icon} {type.label}
                        </option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 pr-3 sm:pr-4 flex items-center pointer-events-none">
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="amount" className="block text-sm font-semibold text-gray-700">
                    Montant <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                      <Receipt className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      id="amount"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      step="0.01"
                      disabled={loading}
                      className="w-full pl-10 sm:pl-12 pr-10 sm:pr-12 py-2.5 sm:py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all text-base sm:text-lg disabled:opacity-50"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 sm:pr-4 flex items-center pointer-events-none">
                      <span className="text-gray-500 font-medium text-sm sm:text-base">DA</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="date" className="block text-sm font-semibold text-gray-700">
                    Date <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                      <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                    </div>
                    <input
                      type="date"
                      id="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      disabled={loading}
                      className="w-full pl-10 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all text-base sm:text-lg disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="description" className="block text-sm font-semibold text-gray-700">
                    Description (optionnel)
                  </label>
                  <textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Ajoutez des détails sur cet achat..."
                    rows="3"
                    disabled={loading}
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all text-base sm:text-lg resize-none disabled:opacity-50"
                  />
                </div>

                <button 
                  onClick={handleSubmit}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2.5 sm:py-3 px-6 rounded-xl font-semibold text-base sm:text-lg shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all duration-200 mt-6 sm:mt-8 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                  {loading ? 'Ajout en cours...' : 'Ajouter le bon'}
                </button>
              </div>
            </div>

            <div className="text-center mt-4 sm:mt-6 text-white text-xs sm:text-sm opacity-75">
              📋 Suivez vos achats efficacement
            </div>
          </div>

          <div className="w-full space-y-6">
            
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-orange-600 to-red-600 p-6 sm:p-8 text-white">
                <div className="flex items-center justify-center mb-3">
                  <div className="bg-white bg-opacity-20 p-2 sm:p-3 rounded-full">
                    <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8" />
                  </div>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-center">Total des Bons</h2>
                <p className="text-orange-100 text-center mt-2 text-sm sm:text-base">Cumul de tous vos achats</p>
              </div>
              
              <div className="p-6 sm:p-8 text-center">
                <div className="text-5xl sm:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">
                  {formatNumber(totalBons)} DA
                </div>
                <p className="text-gray-500 mt-3 text-sm sm:text-base">
                  {bons.length} bon{bons.length > 1 ? 's' : ''} enregistré{bons.length > 1 ? 's' : ''}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4 sm:p-6 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <List className="w-5 h-5 sm:w-6 sm:h-6" />
                    <h3 className="text-lg sm:text-xl font-bold">Historique</h3>
                  </div>
                  <button
                    onClick={() => setShowHistory(!showHistory)}
                    className="text-sm sm:text-base bg-white bg-opacity-20 px-3 py-1 rounded-lg hover:bg-opacity-30 transition-all"
                  >
                    {showHistory ? 'Masquer' : 'Afficher'}
                  </button>
                </div>
              </div>

              {showHistory && (
                <>
                  <div className="p-4 bg-gray-50 border-b border-gray-200">
                    <div className="flex items-center gap-2 mb-3">
                      <Filter className="w-4 h-4 text-purple-600" />
                      <span className="text-sm font-semibold text-gray-700">Filtrer par période</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {periodFilters.map((filter) => (
                        <button
                          key={filter.value}
                          onClick={() => setPeriodFilter(filter.value)}
                          className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                            periodFilter === filter.value
                              ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md'
                              : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                          }`}
                        >
                          <span className="mr-1">{filter.icon}</span>
                          {filter.label}
                        </button>
                      ))}
                    </div>
                    
                    {periodFilter !== 'all' && (
                      <div className="mt-3 p-2 bg-purple-100 rounded-lg">
                        <p className="text-xs sm:text-sm text-purple-800 font-medium">
                          Total période: <span className="font-bold">{formatNumber(calculateFilteredTotal())} DA</span>
                          <span className="text-purple-600 ml-2">({filteredBons.length} bon{filteredBons.length > 1 ? 's' : ''})</span>
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="p-4 sm:p-6 max-h-96 overflow-y-auto">
                    {filteredBons.length === 0 ? (
                      <p className="text-center text-gray-400 py-8">
                        {periodFilter === 'all' 
                          ? 'Aucun bon enregistré' 
                          : `Aucun bon pour ${periodFilters.find(f => f.value === periodFilter)?.label.toLowerCase()}`
                        }
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {filteredBons.slice().reverse().map((bon, index) => (
                          <div 
                            key={index} 
                            className="p-3 sm:p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-100"
                          >
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <div className="font-bold text-indigo-600 text-sm sm:text-base">
                                  {bon.bonNumber}
                                </div>
                                <div className="text-xs sm:text-sm text-gray-600 flex items-center gap-1 mt-1">
                                  <span>{getTypeIcon(bon.purchaseType)}</span>
                                  <span>{getTypeLabel(bon.purchaseType)}</span>
                                </div>
                              </div>
                              <div className="text-lg sm:text-xl font-bold text-orange-600">
                                {formatNumber(bon.amount)} DA
                              </div>
                            </div>
                            <div className="text-xs sm:text-sm text-gray-500">
                              {new Date(bon.date).toLocaleDateString('fr-FR', {
                                day: '2-digit',
                                month: 'long',
                                year: 'numeric'
                              })}
                            </div>
                            {bon.description && (
                              <div className="text-xs sm:text-sm text-gray-600 mt-2 italic">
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