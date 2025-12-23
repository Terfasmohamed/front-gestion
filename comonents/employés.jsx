import { useState, useEffect } from 'react';
import { Users, DollarSign, Calendar, UserPlus, Plus, X, TrendingUp, History, ChevronDown, ChevronUp } from 'lucide-react';

function Employes() {
  // Fonction pour formater les nombres avec des espaces (format français)
  const formatNumber = (number) => {
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(number);
  };

  // Fonction pour formater la date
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
  const [loading, setLoading] = useState(false);
  const [advanceHistory, setAdvanceHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const API_URL = 'https://backend-gestion-shkd.onrender.com/api';

  // Charger les employés au démarrage
  useEffect(() => {
    fetchEmployees();
  }, []);

  // Charger l'historique quand un employé est sélectionné ET que showHistory est true
  useEffect(() => {
    if (selectedEmployee && showHistory) {
      fetchAdvanceHistory(selectedEmployee);
    } else {
      setAdvanceHistory([]);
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

  const fetchAdvanceHistory = async (employeeId) => {
    try {
      setLoadingHistory(true);
      const response = await fetch(`${API_URL}/employees/${employeeId}/advances`);
      const data = await response.json();
      setAdvanceHistory(data);
    } catch (error) {
      console.error('Erreur lors du chargement de l\'historique:', error);
      setAdvanceHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleSubmitAdvance = async () => {
    if (!selectedEmployee || !advanceAmount || !date) {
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
          employeeName: employee?.name || '',
          amount: parseFloat(advanceAmount),
          date: date
        })
      });

      const result = await response.json();

      if (response.ok) {
        alert(`Avance de ${formatNumber(parseFloat(advanceAmount))} DA enregistrée pour ${employee?.name} le ${date}`);
        // Réinitialiser le formulaire
        setAdvanceAmount('');
        setDate(new Date().toISOString().split('T')[0]);
        // Recharger la liste des employés et l'historique si visible
        await fetchEmployees();
        if (showHistory) {
          await fetchAdvanceHistory(selectedEmployee);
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

  const handleAddEmployee = async () => {
    if (!newEmployeeName.trim()) {
      alert('Veuillez entrer un nom');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/employees`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: newEmployeeName })
      });

      const newEmployee = await response.json();

      if (response.ok) {
        alert(`Employé ${newEmployeeName} ajouté avec succès !`);
        setNewEmployeeName('');
        setShowAddEmployee(false);
        // Recharger la liste des employés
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
  const selectedEmployeeTotal = selectedEmployeeData ? selectedEmployeeData.total : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Formulaire Avance */}
          <div className="w-full">
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 sm:p-8 text-white">
                <div className="flex items-center justify-center mb-3">
                  <div className="bg-white bg-opacity-20 p-2 sm:p-3 rounded-full">
                    <DollarSign className="w-6 h-6 sm:w-8 sm:h-8" />
                  </div>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-center">Avance Employé</h2>
                <p className="text-blue-100 text-center mt-2 text-sm sm:text-base">Gérez les avances sur salaire</p>
              </div>

              <div className="p-6 sm:p-8 space-y-5 sm:space-y-6">
                <div className="space-y-2">
                  <label htmlFor="employee" className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Sélectionner un employé
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                      <Users className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                    </div>
                    <select
                      id="employee"
                      value={selectedEmployee}
                      onChange={(e) => setSelectedEmployee(e.target.value)}
                      disabled={loading}
                      className="w-full pl-10 sm:pl-12 pr-10 py-2.5 sm:py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all text-base sm:text-lg appearance-none bg-white disabled:opacity-50"
                    >
                      <option value="">Choisir un employé...</option>
                      {employees.map((employee) => (
                        <option key={employee.id} value={employee.id}>
                          {employee.name} ({employee.id})
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedEmployee && (
                    <div className="mt-3 space-y-3">
                      <div className="p-3 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-200">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700">Total des avances</span>
                          <span className="text-lg font-bold text-orange-600">
                            {formatNumber(selectedEmployeeTotal)} DA
                          </span>
                        </div>
                      </div>

                      {/* Bouton pour afficher/masquer l'historique */}
                      <button
                        onClick={toggleHistory}
                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-blue-500 text-white py-2.5 px-4 rounded-lg font-medium text-sm hover:from-indigo-600 hover:to-blue-600 transition-all duration-200 shadow-md hover:shadow-lg"
                      >
                        <History className="w-4 h-4" />
                        {showHistory ? 'Masquer l\'historique' : 'Voir l\'historique'}
                        {showHistory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>

                      {/* Historique déroulant */}
                      {showHistory && (
                        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl border-2 border-indigo-200 overflow-hidden">
                          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-3">
                            <h3 className="text-white font-semibold text-sm flex items-center gap-2">
                              <History className="w-4 h-4" />
                              Historique des avances
                            </h3>
                          </div>
                          
                          <div className="p-4">
                            {loadingHistory ? (
                              <div className="text-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                                <p className="text-gray-500 text-xs mt-3">Chargement...</p>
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
                                    <div className="flex justify-between items-center">
                                      <div className="flex items-center gap-2">
                                        <Calendar className="w-3.5 h-3.5 text-indigo-600" />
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
                                
                                {/* Mini total */}
                                <div className="bg-gradient-to-r from-orange-100 to-red-100 p-3 rounded-lg border border-orange-300 mt-3">
                                  <div className="flex justify-between items-center">
                                    <span className="text-xs font-bold text-gray-700">TOTAL</span>
                                    <span className="text-base font-bold text-orange-600">
                                      {formatNumber(selectedEmployeeTotal)} DA
                                    </span>
                                  </div>
                                  <p className="text-xs text-gray-500 mt-1">
                                    {advanceHistory.length} avance{advanceHistory.length > 1 ? 's' : ''}
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="amount" className="block text-sm font-semibold text-gray-700">
                    Montant de l'avance
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                      <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      id="amount"
                      value={advanceAmount}
                      onChange={(e) => setAdvanceAmount(e.target.value)}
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
                    Date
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

                <button
                  onClick={handleSubmitAdvance}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2.5 sm:py-3 px-6 rounded-xl font-semibold text-base sm:text-lg shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Enregistrement...' : 'Enregistrer l\'avance'}
                </button>
              </div>
            </div>
          </div>

          {/* Section Ajouter Employé */}
          <div className="w-full">
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 sm:p-8 text-white">
                <div className="flex items-center justify-center mb-3">
                  <div className="bg-white bg-opacity-20 p-2 sm:p-3 rounded-full">
                    <UserPlus className="w-6 h-6 sm:w-8 sm:h-8" />
                  </div>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-center">Nouvel Employé</h2>
                <p className="text-purple-100 text-center mt-2 text-sm sm:text-base">Ajoutez un membre à l'équipe</p>
              </div>

              <div className="p-6 sm:p-8">
                {!showAddEmployee ? (
                  <div className="text-center py-8">
                    <p className="text-gray-600 mb-6 text-sm sm:text-base">
                      Ajoutez un nouvel employé<br />pour commencer à gérer ses avances
                    </p>
                    <button
                      onClick={() => setShowAddEmployee(true)}
                      disabled={loading}
                      className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2.5 sm:py-3 px-6 sm:px-8 rounded-xl font-semibold text-base sm:text-lg shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="w-5 h-5" />
                      Ajouter un employé
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-gray-800">Informations employé</h3>
                      <button
                        onClick={() => {
                          setShowAddEmployee(false);
                          setNewEmployeeName('');
                        }}
                        disabled={loading}
                        className="text-gray-400 hover:text-gray-600 transition-colors p-1 disabled:opacity-50"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="employeeName" className="block text-sm font-semibold text-gray-700">
                        Nom complet
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                          <Users className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                        </div>
                        <input
                          type="text"
                          id="employeeName"
                          value={newEmployeeName}
                          onChange={(e) => setNewEmployeeName(e.target.value)}
                          placeholder="Ex: Jean Dupont"
                          disabled={loading}
                          className="w-full pl-10 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:ring-2 focus:ring-pink-200 outline-none transition-all text-base sm:text-lg disabled:opacity-50"
                        />
                      </div>
                    </div>

                    <button
                      onClick={handleAddEmployee}
                      disabled={loading}
                      className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2.5 sm:py-3 px-6 rounded-xl font-semibold text-base sm:text-lg shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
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