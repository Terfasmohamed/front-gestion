import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, AlertCircle, Users, DollarSign, Package, BarChart3, RefreshCw } from 'lucide-react';

function Statistiques() {
  const formatNumber = (number) => {
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(number);
  };

  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalEntrees: 0,
    totalSorties: 0,
    totalDettes: 0,
    totalDettesEmployes: 0,
    totalEmployes: 0,
    solde: 0
  });
  const [purchaseTypes, setPurchaseTypes] = useState([]);
  const [lastUpdate, setLastUpdate] = useState(null);

  const API_URL = 'https://backend-gestion-shkd.onrender.com/api';

  useEffect(() => {
    fetchAllStats();
  }, []);

  const fetchAllStats = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchEntrees(),
        fetchBons(),
        fetchEmployees(),
        fetchPurchaseTypes()
      ]);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
      alert('Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  };

  const fetchEntrees = async () => {
    try {
      const response = await fetch(`${API_URL}/entrees/total`);
      const data = await response.json();
      setStats(prev => ({ ...prev, totalEntrees: data.total || 0 }));
    } catch (error) {
      console.error('Erreur fetchEntrees:', error);
    }
  };

  const fetchBons = async () => {
    try {
      const response = await fetch(`${API_URL}/bons/total`);
      const data = await response.json();
      setStats(prev => ({
        ...prev,
        totalSorties: data.totalVerse || 0,
        totalDettes: data.totalReste || 0
      }));
    } catch (error) {
      console.error('Erreur fetchBons:', error);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await fetch(`${API_URL}/employees`);
      const data = await response.json();
      
      const totalAvances = data.reduce((sum, emp) => sum + (emp.total || 0), 0);
      const totalNetAPayer = data.reduce((sum, emp) => sum + (emp.netAPayer || 0), 0);
      const dettesEmployes = totalNetAPayer - totalAvances;
      
      setStats(prev => ({
        ...prev,
        totalEmployes: totalAvances,
        totalDettesEmployes: dettesEmployes > 0 ? dettesEmployes : 0
      }));
    } catch (error) {
      console.error('Erreur fetchEmployees:', error);
    }
  };

  const fetchPurchaseTypes = async () => {
    try {
      const response = await fetch(`${API_URL}/purchase-types`);
      const data = await response. json();
      setPurchaseTypes(data);
    } catch (error) {
      console.error('Erreur fetchPurchaseTypes:', error);
    }
  };

  useEffect(() => {
    if (stats.totalEntrees !== undefined && stats.totalSorties !== undefined && stats.totalEmployes !== undefined) {
      const newSolde = stats.totalEntrees - (stats.totalSorties + stats.totalEmployes);
      setStats(prev => ({ ...prev, solde: newSolde }));
    }
  }, [stats. totalEntrees, stats.totalSorties, stats.totalEmployes]);

  const StatCard = ({ title, value, icon:  Icon, color, bgGradient, borderColor, subtext }) => (
    <div className={`bg-white rounded-xl sm:rounded-2xl shadow-lg sm:shadow-xl overflow-hidden border-2 ${borderColor} transform hover:scale-105 transition-all duration-300`}>
      <div className={`${bgGradient} p-4 sm:p-6 text-white`}>
        <div className="flex items-center justify-between mb-2">
          <div className=" bg-opacity-20 p-2 sm:p-3 rounded-full">
            <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="text-xs sm:text-sm md:text-base font-semibold px-2 sm:px-3 py-1 rounded-full  bg-opacity-20">
            {title}
          </div>
        </div>
        <div className="mt-3 sm:mt-4">
          <p className="text-xl sm:text-2xl md:text-3xl font-bold break-words">{formatNumber(value)} DA</p>
          {subtext && <p className="text-xs mt-2 opacity-90 break-words">{subtext}</p>}
        </div>
      </div>
    </div>
  );

  const TypeCard = ({ type }) => {
    // Calculer le reste à payer des employés pour ce type
    const resteAPayerEmployes = type.totalNetAPayer - type.totalEmployees;
    
    return (
      <div className="bg-white rounded-xl shadow-lg overflow-hidden border-2 border-purple-200 hover:shadow-xl transition-all duration-300">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 sm:p-4 text-white">
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="text-2xl sm:text-3xl">{type.icon}</span>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-base sm:text-lg truncate">{type.name}</h3>
            </div>
          </div>
        </div>
        <div className="p-3 sm:p-4 space-y-2 sm:space-y-3">
          {/* Section Bons */}
          <div className="pb-2 border-b border-gray-200">
            <h4 className="text-xs font-bold text-gray-700 mb-2 flex items-center gap-1">
              <Package className="w-3 h-3" />
              BONS
            </h4>
            <div className="space-y-2">
              <div className="flex justify-between items-center gap-2">
                <span className="text-xs text-gray-600 flex-shrink-0">Total Bons</span>
                <span className="text-xs sm:text-sm font-bold text-purple-600 break-words text-right">{formatNumber(type. totalBons)} DA</span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-xs text-gray-600 flex-shrink-0">Versé</span>
                <span className="text-xs sm:text-sm font-bold text-green-600 break-words text-right">{formatNumber(type. totalVerse)} DA</span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-xs text-gray-600 flex-shrink-0">Reste à payer</span>
                <span className="text-xs sm:text-sm font-bold text-orange-600 break-words text-right">{formatNumber(type.resteAPayer)} DA</span>
              </div>
            </div>
          </div>

          {/* Section Employés */}
          <div className="pb-2 border-b border-gray-200">
            <h4 className="text-xs font-bold text-gray-700 mb-2 flex items-center gap-1">
              <Users className="w-3 h-3" />
              EMPLOYÉS
            </h4>
            <div className="space-y-2">
              <div className="flex justify-between items-center gap-2">
                <span className="text-xs text-gray-600 flex-shrink-0">Avances versées</span>
                <span className="text-xs sm:text-sm font-bold text-blue-600 break-words text-right">{formatNumber(type. totalEmployees)} DA</span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-xs text-gray-600 flex-shrink-0">Net à payer</span>
                <span className="text-xs sm:text-sm font-bold text-indigo-600 break-words text-right">{formatNumber(type.totalNetAPayer || 0)} DA</span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-xs text-gray-600 flex-shrink-0">Reste à payer</span>
                <span className="text-xs sm:text-sm font-bold text-red-600 break-words text-right">{formatNumber(resteAPayerEmployes > 0 ? resteAPayerEmployes : 0)} DA</span>
              </div>
            </div>
          </div>

          {/* Total Type */}
          <div className="pt-2">
            <div className="flex justify-between items-center gap-2 mb-2">
              <span className="text-xs font-bold text-gray-700 flex-shrink-0">TOTAL TYPE</span>
              <span className="text-base sm:text-lg font-bold text-purple-700 break-words text-right">{formatNumber(type.totalType)} DA</span>
            </div>
            <div className="flex justify-between items-center bg-gradient-to-r from-indigo-50 to-purple-50 p-2 rounded-lg gap-2">
              <span className="text-xs font-bold text-gray-700 flex-shrink-0">Total Payé</span>
              <span className="text-sm sm:text-base font-bold text-indigo-600 break-words text-right">{formatNumber(type.totalPaye)} DA</span>
            </div>
            
            {/* Total Reste à Payer (Bons + Employés) */}
            <div className="flex justify-between items-center bg-gradient-to-r from-red-50 to-orange-50 p-2 rounded-lg gap-2 mt-2">
              <span className="text-xs font-bold text-gray-700 flex-shrink-0">Total Reste</span>
              <span className="text-sm sm:text-base font-bold text-red-600 break-words text-right">
                {formatNumber(type. resteAPayer + (resteAPayerEmployes > 0 ? resteAPayerEmployes : 0))} DA
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const totalDettesGlobal = stats.totalDettes + stats.totalDettesEmployes;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-3 sm:p-4 md:p-6 lg: p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl sm:shadow-2xl p-4 sm:p-6 md:p-8 mb-4 sm:mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-3 sm:p-4 rounded-full flex-shrink-0">
                <BarChart3 className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Statistiques</h1>
                <p className="text-gray-600 text-xs sm:text-sm mt-1 break-words">
                  Vue d'ensemble de votre activité
                </p>
                {lastUpdate && (
                  <p className="text-xs text-gray-400 mt-1">
                    Mise à jour: {lastUpdate.toLocaleTimeString('fr-FR')}
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={fetchAllStats}
              disabled={loading}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2.5 sm:py-3 px-4 sm:px-6 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto text-sm sm:text-base"
            >
              <RefreshCw className={`w-4 h-4 sm:w-5 sm:h-5 ${loading ?  'animate-spin' : ''}`} />
              {loading ? 'Chargement...' : 'Actualiser'}
            </button>
          </div>
        </div>

        {/* Statistiques principales */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6 mb-4 sm:mb-6">
          <StatCard
            title="ENTRÉES"
            value={stats.totalEntrees}
            icon={TrendingUp}
            bgGradient="bg-gradient-to-r from-green-500 to-emerald-600"
            borderColor="border-green-300"
            subtext="Total des revenus"
          />
          
          <StatCard
            title="SORTIES DES BONS"
            value={stats.totalSorties}
            icon={TrendingDown}
            bgGradient="bg-gradient-to-r from-red-500 to-pink-600"
            borderColor="border-red-300"
            subtext="Paiements effectués"
          />
          
          <StatCard
            title="DETTES"
            value={totalDettesGlobal}
            icon={AlertCircle}
            bgGradient="bg-gradient-to-r from-orange-500 to-red-600"
            borderColor="border-orange-300"
            subtext={`Bons:  ${formatNumber(stats.totalDettes)} DA | Employés: ${formatNumber(stats.totalDettesEmployes)} DA`}
          />
          
          <StatCard
            title="EMPLOYÉS"
            value={stats. totalEmployes}
            icon={Users}
            bgGradient="bg-gradient-to-r from-blue-500 to-indigo-600"
            borderColor="border-blue-300"
            subtext="Total des avances"
          />
          
          <StatCard
            title="SOLDE"
            value={stats. solde}
            icon={DollarSign}
            bgGradient={stats.solde >= 0 ? "bg-gradient-to-r from-teal-500 to-cyan-600" : "bg-gradient-to-r from-rose-500 to-red-600"}
            borderColor={stats.solde >= 0 ? "border-teal-300" : "border-rose-300"}
            subtext={stats.solde >= 0 ?  "Disponible en caisse" : "Déficit de caisse"}
          />
          
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg sm:shadow-xl overflow-hidden border-2 border-purple-300">
            <div className="bg-gradient-to-r from-purple-500 to-indigo-600 p-4 sm:p-6 text-white">
           
            </div>
          </div>
        </div>

        {/* Section des types */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl sm:shadow-2xl p-4 sm:p-6 md:p-8 mb-4 sm:mb-6">
          <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-2. 5 sm:p-3 rounded-full flex-shrink-0">
              <Package className="w-5 h-5 sm:w-6 sm: h-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-xl sm: text-2xl font-bold text-gray-800">Détails par Type</h2>
              <p className="text-gray-600 text-xs sm:text-sm break-words">Analyse détaillée de chaque catégorie</p>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8 sm:py-12">
              <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-purple-600 mx-auto"></div>
              <p className="text-gray-500 mt-4 text-sm sm:text-base">Chargement des données...</p>
            </div>
          ) : purchaseTypes.length === 0 ? (
            <div className="text-center py-8 sm:py-12">
              <Package className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-sm sm:text-base">Aucun type d'achat enregistré</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
              {purchaseTypes.map((type, index) => (
                <TypeCard key={index} type={type} />
              ))}
            </div>
          )}
        </div>

        {/* Section récapitulative */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl sm:shadow-2xl p-4 sm:p-6 md:p-8">
          <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
            <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-2.5 sm:p-3 rounded-full flex-shrink-0">
              <BarChart3 className="w-5 h-5 sm: w-6 sm:h-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Analyse Financière</h2>
              <p className="text-gray-600 text-xs sm:text-sm break-words">Vue synthétique de la situation</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 sm:p-6 border-2 border-green-200">
              <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 flex-shrink-0" />
                <span>Revenus</span>
              </h3>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-sm sm:text-base text-gray-700">Total des entrées</span>
                  <span className="text-lg sm:text-xl font-bold text-green-600 break-words text-right">{formatNumber(stats.totalEntrees)} DA</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-4 sm:p-6 border-2 border-red-200">
              <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
                <TrendingDown className="w-4 h-4 sm: w-5 sm:h-5 text-red-600 flex-shrink-0" />
                <span>Sorties de caisse</span>
              </h3>
              <div className="space-y-2 sm: space-y-3">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-xs sm:text-sm text-gray-600">Paiements bons</span>
                  <span className="text-sm sm:text-base font-bold text-red-600 break-words text-right">{formatNumber(stats.totalSorties)} DA</span>
                </div>
                <div className="flex justify-between items-center gap-2">
                  <span className="text-xs sm:text-sm text-gray-600">Avances employés</span>
                  <span className="text-sm sm: text-base font-bold text-blue-600 break-words text-right">{formatNumber(stats. totalEmployes)} DA</span>
                </div>
                <div className="pt-2 sm:pt-3 border-t-2 border-red-200">
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-xs sm:text-sm font-bold text-gray-700">TOTAL SORTIES</span>
                    <span className="text-lg sm:text-xl font-bold text-red-700 break-words text-right">
                      {formatNumber(stats.totalSorties + stats.totalEmployes)} DA
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section Dettes séparée */}
          <div className="mt-4 sm:mt-6 bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-4 sm:p-6 border-2 border-orange-200">
            <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600 flex-shrink-0" />
              <span>Dettes à payer</span>
            </h3>
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between items-center gap-2">
                <span className="text-xs sm:text-sm text-gray-600">Dettes bons (reste à payer)</span>
                <span className="text-sm sm: text-base font-bold text-orange-600 break-words text-right">{formatNumber(stats.totalDettes)} DA</span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-xs sm: text-sm text-gray-600">Dettes employés (reste à verser)</span>
                <span className="text-sm sm:text-base font-bold text-purple-600 break-words text-right">{formatNumber(stats. totalDettesEmployes)} DA</span>
              </div>
              <div className="pt-2 sm:pt-3 border-t-2 border-orange-300">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-xs sm:text-sm font-bold text-gray-700">TOTAL DETTES</span>
                  <span className="text-lg sm:text-xl font-bold text-orange-700 break-words text-right">
                    {formatNumber(totalDettesGlobal)} DA
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className={`mt-4 sm:mt-6 p-4 sm:p-6 rounded-xl border-2 ${stats.solde >= 0 ?  'bg-gradient-to-br from-teal-50 to-cyan-50 border-teal-300' : 'bg-gradient-to-br from-rose-50 to-red-50 border-rose-300'}`}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm: gap-4">
              <div className="flex items-center gap-2 sm:gap-3">
                <DollarSign className={`w-6 h-6 sm:w-8 sm:h-8 flex-shrink-0 ${stats.solde >= 0 ?  'text-teal-600' : 'text-rose-600'}`} />
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-gray-800">Solde de Caisse</h3>
                  <p className="text-xs text-gray-600 break-words">Entrées - (Paiements + Avances)</p>
                </div>
              </div>
              <div className="text-left sm:text-right w-full sm:w-auto">
                <p className={`text-2xl sm:text-3xl font-bold break-words ${stats.solde >= 0 ? 'text-teal-600' : 'text-rose-600'}`}>
                  {formatNumber(stats.solde)} DA
                </p>
                <p className={`text-xs sm:text-sm font-semibold ${stats.solde >= 0 ? 'text-teal-700' : 'text-rose-700'}`}>
                  {stats.solde >= 0 ? '✓ Disponible' :  '⚠ Déficit'}
                </p>
              </div>
            </div>
            {totalDettesGlobal > 0 && (
              <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-300">
                <p className="text-xs text-gray-600 text-center break-words">
                  ⚠️ Vous avez {formatNumber(totalDettesGlobal)} DA de dettes à régler
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Statistiques;