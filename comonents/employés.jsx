import { useState, useEffect } from 'react';
import { Users, DollarSign, Calendar, UserPlus, Plus, X, TrendingUp, History, ChevronDown, ChevronUp, Tag, Receipt, Wallet, FileText } from 'lucide-react';

function Employes() {
  const formatNumber = (number) => {
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(number);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  };

  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [advanceAmount, setAdvanceAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [newEmployeeName, setNewEmployeeName] = useState('');
  const [newEmployeeType, setNewEmployeeType] = useState('');
  const [loading, setLoading] = useState(false);
  const [advanceHistory, setAdvanceHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [purchaseTypes, setPurchaseTypes] = useState([]);
  const [employeeDetail, setEmployeeDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  
  // États pour Net à payer
  const [showNetAPayer, setShowNetAPayer] = useState(false);
  const [netAPayerAmount, setNetAPayerAmount] = useState('');
  const [netAPayerRemarque, setNetAPayerRemarque] = useState('');
  const [netAPayerHistory, setNetAPayerHistory] = useState([]);
  const [showNetAPayerHistory, setShowNetAPayerHistory] = useState(false);

  const API_URL = 'https://backend-gestion-shkd.onrender.com/api';

  useEffect(() => {
    fetchEmployees();
    fetchPurchaseTypes();
  }, []);

  useEffect(() => {
    if (selectedEmployee && showHistory) {
      fetchAdvanceHistory(selectedEmployee);
      fetchEmployeeDetail(selectedEmployee);
    } else {
      setAdvanceHistory([]);
      setEmployeeDetail(null);
      setNetAPayerHistory([]);
    }
  }, [selectedEmployee, showHistory]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/employees`);
      const data = await response.json();
      setEmployees(data);
    } catch (error) {
      console.error('Erreur lors du chargement des employés:', error);
      alert('Erreur lors du chargement des employés');
    } finally {
      setLoading(false);
    }
  };

  const fetchPurchaseTypes = async () => {
    try {
      const response = await fetch(`${API_URL}/purchase-types`);
      const data = await response.json();
      setPurchaseTypes(data);
    } catch (error) {
      console.error('Erreur lors du chargement des types:', error);
    }
  };

  const fetchAdvanceHistory = async (employeeId) => {
    try {
      setLoadingHistory(true);
      const response = await fetch(`${API_URL}/employees/${employeeId}/advances`);
      const data = await response.json();
      // Inverser l'ordre pour afficher le plus récent en premier (dernier inséré en premier)
      const reversedData = [... data].reverse();
      setAdvanceHistory(reversedData);
    } catch (error) {
      console.error('Erreur lors du chargement de l\'historique:', error);
      setAdvanceHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  const fetchEmployeeDetail = async (employeeId) => {
    try {
      setLoadingDetail(true);
      const response = await fetch(`${API_URL}/employees/${employeeId}/total-detail`);
      const data = await response.json();
      setEmployeeDetail(data);
      // Inverser l'ordre pour afficher le plus récent en premier (dernier inséré en premier)
      const reversedHistory = [...(data.netAPayerHistory || [])].reverse();
      setNetAPayerHistory(reversedHistory);
    } catch (error) {
      console.error('Erreur lors du chargement du détail:', error);
      setEmployeeDetail(null);
      setNetAPayerHistory([]);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleSubmitAdvance = async () => {
    if (!selectedEmployee || ! advanceAmount || !date) {
      alert('Veuillez remplir tous les champs');
      return;
    }

    const employee = employees.find(e => e.id === selectedEmployee);

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/advances`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          employeeId: selectedEmployee,
          employeeName: employee?. name || '',
          amount: parseFloat(advanceAmount),
          date: date
        })
      });

      const result = await response.json();

      if (response.ok) {
        alert(`Avance de ${formatNumber(parseFloat(advanceAmount))} DA enregistrée pour ${employee?. name} le ${date}`);
        setAdvanceAmount('');
        setDate(new Date().toISOString().split('T')[0]);
        await fetchEmployees();
        
        if (showHistory) {
          await fetchAdvanceHistory(selectedEmployee);
          await fetchEmployeeDetail(selectedEmployee);
        }
      } else {
        alert(`Erreur: ${result.error}`);
      }
    } catch (error) {
      console.error('Erreur lors de l\'ajout de l\'avance:', error);
      alert('Erreur lors de l\'ajout de l\'avance');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitNetAPayer = async () => {
    if (!selectedEmployee || !netAPayerAmount) {
      alert('Veuillez remplir le montant');
      return;
    }

    const employee = employees.find(e => e.id === selectedEmployee);

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/employees/${selectedEmployee}/net-a-payer`, {
        method: 'POST',
        headers:  {
          'Content-Type':  'application/json',
        },
        body: JSON.stringify({
          montant: parseFloat(netAPayerAmount),
          remarque:  netAPayerRemarque
        })
      });

      const result = await response.json();

      if (response.ok) {
        alert(`${formatNumber(parseFloat(netAPayerAmount))} DA ajouté au net à payer de ${employee?.name}`);
        setNetAPayerAmount('');
        setNetAPayerRemarque('');
        setShowNetAPayer(false);
        await fetchEmployees();
        
        if (showHistory) {
          await fetchEmployeeDetail(selectedEmployee);
        }
      } else {
        alert(`Erreur: ${result.error}`);
      }
    } catch (error) {
      console.error('Erreur lors de l\'ajout au net à payer:', error);
      alert('Erreur lors de l\'ajout au net à payer');
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmployee = async () => {
    if (!newEmployeeName. trim()) {
      alert('Veuillez entrer un nom');
      return;
    }

    if (!newEmployeeType) {
      alert('Veuillez sélectionner un type');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/employees`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newEmployeeName,
          type: newEmployeeType
        })
      });

      const newEmployee = await response.json();

      if (response.ok) {
        alert(`Employé ${newEmployeeName} ajouté avec succès avec le type ${newEmployeeType}!`);
        setNewEmployeeName('');
        setNewEmployeeType('');
        setShowAddEmployee(false);
        fetchEmployees();
      } else {
        alert(`Erreur: ${newEmployee.error}`);
      }
    } catch (error) {
      console.error('Erreur lors de l\'ajout de l\'employé:', error);
      alert('Erreur lors de l\'ajout de l\'employé');
    } finally {
      setLoading(false);
    }
  };

  const toggleHistory = () => {
    setShowHistory(!showHistory);
  };

  const selectedEmployeeData = employees.find(e => e.id === selectedEmployee);
  const selectedEmployeeTotal = selectedEmployeeData ?  selectedEmployeeData.total : 0;
  const selectedEmployeeType = selectedEmployeeData ? selectedEmployeeData.type : '';
  const selectedEmployeeNetAPayer = selectedEmployeeData ?  selectedEmployeeData.netAPayer : 0;

  const getTypeIcon = (typeName) => {
    const type = purchaseTypes.find(t => t.name === typeName);
    return type?. icon || '📋';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-3 sm:p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Layout:  colonne sur mobile, 2 colonnes sur desktop */}
        <div className="flex flex-col lg:grid lg:grid-cols-2 gap-4 sm:gap-6">
          
          {/* Formulaire Avance */}
          <div className="w-full">
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl sm:shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 sm:p-6 md:p-8 text-white">
                <div className="flex items-center justify-center mb-2 sm:mb-3">
                  <div className="bg-opacity-20 p-2 sm:p-3 rounded-full">
                    <DollarSign className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8" />
                  </div>
                </div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-center">Avance Employé</h2>
                <p className="text-blue-100 text-center mt-1 sm:mt-2 text-xs sm:text-sm md:text-base">Gérez les avances sur salaire</p>
              </div>

              <div className="p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-5 md:space-y-6">
                <div className="space-y-2">
                  <label htmlFor="employee" className="block text-xs sm:text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Users className="w-3. 5 h-3.5 sm:w-4 sm: h-4 flex-shrink-0" />
                    <span>Sélectionner un employé</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                      <Users className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                    </div>
                    <select
                      id="employee"
                      value={selectedEmployee}
                      onChange={(e) => setSelectedEmployee(e.target.value)}
                      disabled={loading}
                      className="w-full pl-10 pr-8 py-2.5 sm:py-3 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all text-sm sm:text-base appearance-none bg-white disabled:opacity-50"
                      style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
                    >
                      <option value="">Choisir un employé... </option>
                      {employees. map((employee) => (
                        <option key={employee.id} value={employee.id}>
                          {employee.name} ({employee.id}) {employee.type && `- ${getTypeIcon(employee.type)} ${employee.type}`}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400 pointer-events-none" />
                  </div>

                  {selectedEmployee && (
                    <div className="mt-3 space-y-2 sm:space-y-3">
                      {/* Affichage du type de l'employé */}
                      {selectedEmployeeType && (
                        <div className="p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-200">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Tag className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                              <span className="text-xs sm:text-sm font-medium text-gray-700">Type assigné</span>
                            </div>
                            <span className="text-xs sm:text-sm font-bold text-indigo-600">
                              {getTypeIcon(selectedEmployeeType)} {selectedEmployeeType}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Détail du total */}
                      {employeeDetail && ! loadingDetail ?  (
                        <div className="p-3 sm:p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border-2 border-orange-200 space-y-2. 5">
                          <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-1. 5 xs:gap-2">
                            <span className="text-xs sm:text-sm font-medium text-gray-700">Avances payées</span>
                            <span className="text-sm sm:text-base font-bold text-blue-600">
                              {formatNumber(employeeDetail.totalAvances)} DA
                            </span>
                          </div>
                          <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-1.5 xs:gap-2">
                            <span className="text-xs sm:text-sm font-medium text-gray-700 flex items-center gap-1">
                              <Wallet className="w-3. 5 h-3.5" />
                              Net à payer
                            </span>
                            <span className="text-sm sm:text-base font-bold text-green-600">
                              {formatNumber(employeeDetail.netAPayer)} DA
                            </span>
                          </div>
                          <div className="pt-2 border-t-2 border-orange-300">
                            <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-1.5 xs:gap-2">
                              <span className="text-xs sm:text-sm font-bold text-gray-800">RESTE À PAYER</span>
                              <span className="text-lg sm:text-xl font-bold text-orange-600">
                                {formatNumber(employeeDetail.resteAPayer)} DA
                              </span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-200">
                          <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-1.5 xs:gap-2">
                            <span className="text-xs sm:text-sm font-medium text-gray-700">Total général</span>
                            <span className="text-base sm:text-lg font-bold text-orange-600">
                              {formatNumber(selectedEmployeeTotal)} DA
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Bouton Ajouter au Net à payer */}
                      <button
                        onClick={() => setShowNetAPayer(! showNetAPayer)}
                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-2.5 px-4 rounded-lg font-medium text-xs sm:text-sm hover:from-green-600 hover:to-emerald-600 transition-all duration-200 shadow-md hover:shadow-lg"
                      >
                        <Wallet className="w-4 h-4" />
                        {showNetAPayer ? 'Annuler' : 'Ajouter au Net à payer'}
                      </button>

                      {/* Formulaire Net à payer */}
                      {showNetAPayer && (
                        <div className="p-3 sm:p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-green-200 space-y-3">
                          <h3 className="text-green-700 font-semibold text-xs sm:text-sm flex items-center gap-2">
                            <Wallet className="w-4 h-4" />
                            Ajouter au Net à payer
                          </h3>
                          
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <DollarSign className="w-4 h-4 text-gray-400" />
                            </div>
                            <input
                              type="number"
                              value={netAPayerAmount}
                              onChange={(e) => setNetAPayerAmount(e.target.value)}
                              placeholder="Montant à ajouter"
                              step="0.01"
                              disabled={loading}
                              className="w-full pl-10 pr-12 py-2.5 border-2 border-green-200 rounded-lg focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all text-sm sm: text-base disabled:opacity-50"
                            />
                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                              <span className="text-gray-500 font-medium text-xs sm:text-sm">DA</span>
                            </div>
                          </div>

                          <div className="relative">
                            <div className="absolute top-3 left-0 pl-3 pointer-events-none">
                              <FileText className="w-4 h-4 text-gray-400" />
                            </div>
                            <textarea
                              value={netAPayerRemarque}
                              onChange={(e) => setNetAPayerRemarque(e. target.value)}
                              placeholder="Remarque (optionnel) - Ex: Prime du mois, Bonus..."
                              rows="3"
                              disabled={loading}
                              className="w-full pl-10 pr-3 py-2.5 border-2 border-green-200 rounded-lg focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all text-sm resize-none disabled:opacity-50"
                            />
                          </div>

                          <button
                            onClick={handleSubmitNetAPayer}
                            disabled={loading || !netAPayerAmount}
                            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-2.5 px-4 rounded-lg font-semibold text-sm shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {loading ? 'Ajout...' : 'Confirmer l\'ajout'}
                          </button>
                        </div>
                      )}

                      <button
                        onClick={toggleHistory}
                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-blue-500 text-white py-2.5 px-4 rounded-lg font-medium text-xs sm:text-sm hover: from-indigo-600 hover:to-blue-600 transition-all duration-200 shadow-md hover:shadow-lg"
                      >
                        <History className="w-4 h-4" />
                        {showHistory ? 'Masquer l\'historique' : 'Voir l\'historique'}
                        {showHistory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>

                      {showHistory && (
                        <div className="space-y-3">
                          {/* Historique des avances */}
                          <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl border-2 border-indigo-200 overflow-hidden">
                            <div className="bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-3">
                              <h3 className="text-white font-semibold text-xs sm:text-sm flex items-center gap-2">
                                <Receipt className="w-4 h-4" />
                                Historique des avances
                              </h3>
                            </div>
                            
                            <div className="p-3 sm:p-4">
                              {loadingHistory ? (
                                <div className="text-center py-8">
                                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                                  <p className="text-gray-500 text-xs mt-3">Chargement... </p>
                                </div>
                              ) : advanceHistory.length === 0 ? (
                                <div className="text-center py-8">
                                  <TrendingUp className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                  <p className="text-gray-500 text-xs">
                                    Aucune avance enregistrée
                                  </p>
                                </div>
                              ) : (
                                <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                                  {advanceHistory.map((advance, index) => (
                                    <div
                                      key={index}
                                      className="bg-white p-3 rounded-lg border border-indigo-100 hover:shadow-sm transition-shadow"
                                    >
                                      <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center gap-2">
                                        <div className="flex items-center gap-2">
                                          <Calendar className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
                                          <span className="text-xs font-medium text-gray-700">
                                            {formatDate(advance.date)}
                                          </span>
                                        </div>
                                        <span className="text-sm font-bold text-indigo-600">
                                          {formatNumber(advance.amount)} DA
                                        </span>
                                      </div>
                                    </div>
                                  ))}
                                  
                                  {/* Résumé financier */}
                                  {employeeDetail && (
                                    <div className="space-y-2 mt-3">
                                      <div className="bg-gradient-to-r from-blue-100 to-indigo-100 p-3 rounded-lg border border-blue-300">
                                        <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center gap-1.5">
                                          <span className="text-xs font-bold text-gray-700">TOTAL AVANCES</span>
                                          <span className="text-base font-bold text-blue-600">
                                            {formatNumber(employeeDetail.totalAvances)} DA
                                          </span>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1">
                                          {advanceHistory.length} avance{advanceHistory.length > 1 ?  's' : ''}
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Historique Net à payer */}
                          {netAPayerHistory.length > 0 && (
                            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-green-200 overflow-hidden">
                              <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-4 py-3">
                                <h3 className="text-white font-semibold text-xs sm:text-sm flex items-center gap-2">
                                  <Wallet className="w-4 h-4" />
                                  Historique Net à payer
                                </h3>
                              </div>
                              <div className="p-3 sm:p-4">
                                <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                                  {netAPayerHistory.map((entry, index) => (
                                    <div key={index} className="bg-white p-3 rounded-lg border border-green-100 hover: shadow-sm transition-shadow">
                                      {/* Remarque en premier */}
                                      {entry.remarque && (
                                        <div className="flex items-start gap-2 bg-green-50 p-2 rounded mb-2">
                                          <FileText className="w-3 h-3 text-green-600 mt-0.5 flex-shrink-0" />
                                          <p className="text-xs text-green-700 font-medium">{entry.remarque}</p>
                                        </div>
                                      )}
                                      {/* Montant et date ensuite */}
                                      <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center gap-2">
                                        <div className="flex items-center gap-2">
                                          <Calendar className="w-3.5 h-3.5 text-green-600 flex-shrink-0" />
                                          <span className="text-xs font-medium text-gray-700">{formatDate(entry.date)}</span>
                                        </div>
                                        <span className="text-sm font-bold text-green-600">{formatNumber(entry.montant)} DA</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Résumé final */}
                          {employeeDetail && (
                            <div className="space-y-2 mt-3">
                              <div className="bg-gradient-to-r from-green-100 to-emerald-100 p-3 rounded-lg border border-green-300">
                                <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center gap-1.5">
                                  <span className="text-xs font-bold text-gray-700">NET À PAYER</span>
                                  <span className="text-base font-bold text-green-600">
                                    {formatNumber(employeeDetail.netAPayer)} DA
                                  </span>
                                </div>
                              </div>
                              
                              <div className="bg-gradient-to-r from-orange-100 to-red-100 p-3 rounded-lg border-2 border-orange-400">
                                <div className="flex flex-col xs:flex-row xs:justify-between xs: items-center gap-1.5">
                                  <span className="text-xs font-bold text-gray-700">RESTE À PAYER</span>
                                  <span className="text-lg font-bold text-orange-600">
                                    {formatNumber(employeeDetail.resteAPayer)} DA
                                  </span>
                                </div>
                                <p className="text-xs text-gray-600 mt-2">
                                  Net ({formatNumber(employeeDetail.netAPayer)}) - Avances ({formatNumber(employeeDetail.totalAvances)})
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="amount" className="block text-xs sm:text-sm font-semibold text-gray-700">
                    Montant de l'avance
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      id="amount"
                      value={advanceAmount}
                      onChange={(e) => setAdvanceAmount(e.target.value)}
                      placeholder="0. 00"
                      step="0.01"
                      disabled={loading}
                      className="w-full pl-10 pr-12 py-2.5 sm:py-3 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all text-sm sm:text-base disabled:opacity-50"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 font-medium text-xs sm:text-sm">DA</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="date" className="block text-xs sm:text-sm font-semibold text-gray-700">
                    Date
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                    </div>
                    <input
                      type="date"
                      id="date"
                      value={date}
                      onChange={(e) => setDate(e.target. value)}
                      disabled={loading}
                      className="w-full pl-10 pr-3 py-2.5 sm:py-3 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all text-sm sm: text-base disabled:opacity-50"
                    />
                  </div>
                </div>

                <button
                  onClick={handleSubmitAdvance}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2.5 sm:py-3 px-6 rounded-lg sm:rounded-xl font-semibold text-sm sm:text-base shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all duration-200 disabled: opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Enregistrement...' : 'Enregistrer l\'avance'}
                </button>
              </div>
            </div>
          </div>

          {/* Section Ajouter Employé */}
          <div className="w-full">
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl sm:shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4 sm:p-6 md:p-8 text-white">
                <div className="flex items-center justify-center mb-2 sm:mb-3">
                  <div className="bg-opacity-20 p-2 sm:p-3 rounded-full">
                    <UserPlus className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8" />
                  </div>
                </div>
                <h2 className="text-xl sm:text-2xl md: text-3xl font-bold text-center">Nouvel Employé</h2>
                <p className="text-purple-100 text-center mt-1 sm:mt-2 text-xs sm:text-sm md:text-base">Ajoutez un membre à l'équipe</p>
              </div>

              <div className="p-4 sm:p-6 md:p-8">
                {! showAddEmployee ? (
                  <div className="text-center py-8">
                    <p className="text-gray-600 mb-6 text-xs sm:text-sm px-2">
                      Ajoutez un nouvel employé<br />pour commencer à gérer ses avances
                    </p>
                    <button
                      onClick={() => setShowAddEmployee(true)}
                      disabled={loading}
                      className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2.5 sm:py-3 px-6 sm:px-8 rounded-lg sm:rounded-xl font-semibold text-sm sm:text-base shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                      Ajouter un employé
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 sm:space-y-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base sm:text-lg font-bold text-gray-800">Informations employé</h3>
                      <button
                        onClick={() => {
                          setShowAddEmployee(false);
                          setNewEmployeeName('');
                          setNewEmployeeType('');
                        }}
                        disabled={loading}
                        className="text-gray-400 hover:text-gray-600 transition-colors p-1 disabled:opacity-50"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="employeeName" className="block text-xs sm:text-sm font-semibold text-gray-700">
                        Nom complet
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Users className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                        </div>
                        <input
                          type="text"
                          id="employeeName"
                          value={newEmployeeName}
                          onChange={(e) => setNewEmployeeName(e.target.value)}
                          placeholder="Ex: Jean Dupont"
                          disabled={loading}
                          className="w-full pl-10 pr-3 py-2.5 sm:py-3 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:border-pink-500 focus:ring-2 focus:ring-pink-200 outline-none transition-all text-sm sm:text-base disabled:opacity-50"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="employeeType" className="block text-xs sm:text-sm font-semibold text-gray-700">
                        Type d'employé <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                          <Tag className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                        </div>
                        <select
                          id="employeeType"
                          value={newEmployeeType}
                          onChange={(e) => setNewEmployeeType(e.target.value)}
                          disabled={loading}
                          className="w-full pl-10 pr-8 py-2.5 sm:py-3 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:border-pink-500 focus:ring-2 focus:ring-pink-200 outline-none transition-all text-sm sm: text-base appearance-none bg-white disabled:opacity-50"
                          style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
                        >
                          <option value="">Sélectionner un type... </option>
                          {purchaseTypes.map((type) => (
                            <option key={type.name} value={type.name}>
                              {type.icon} {type.name}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400 pointer-events-none" />
                      </div>
                      <p className="text-xs text-gray-500 mt-1 px-1">
                        Les bons de ce type seront automatiquement ajoutés au total de l'employé
                      </p>
                    </div>

                    <button
                      onClick={handleAddEmployee}
                      disabled={loading}
                      className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2.5 sm:py-3 px-6 rounded-lg sm:rounded-xl font-semibold text-sm sm:text-base shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? 'Ajout en cours...' : 'Confirmer l\'ajout'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Employes;