import { useState, useEffect } from 'react';
import { DollarSign, Calendar, TrendingUp, List, MessageSquare } from 'lucide-react';

function Entrées() {
  const formatNumber = (number) => {
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(number);
  };

  const [formData, setFormData] = useState({
    montant: '',
    date: new Date().toISOString().split('T')[0],
    remarque: ''
  });
  const [entrees, setEntrees] = useState([]);
  const [totalEntrees, setTotalEntrees] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const API_URL = 'https://backend-gestion-shkd.onrender.com/api';

  useEffect(() => {
    fetchEntrees();
    fetchTotal();
  }, []);

  const fetchEntrees = async () => {
    try {
      const response = await fetch(`${API_URL}/entrees`);
      const data = await response.json();
      setEntrees(data);
    } catch (error) {
      console.error('Erreur lors du chargement des entrées:', error);
    }
  };

  const fetchTotal = async () => {
    try {
      const response = await fetch(`${API_URL}/entrees/total`);
      const data = await response.json();
      setTotalEntrees(data.total);
    } catch (error) {
      console.error('Erreur lors du chargement du total:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.montant || !formData.date) {
      alert('Veuillez remplir le montant et la date');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/entrees`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          montant: parseFloat(formData.montant),
          date: formData.date,
          remarque: formData.remarque
        })
      });

      const result = await response.json();

      if (response.ok) {
        alert(`Entrée de ${formData.montant}DA enregistrée pour le ${formData.date}`);
        
        setFormData({
          montant: '',
          date: new Date().toISOString().split('T')[0],
          remarque: ''
        });

        fetchEntrees();
        fetchTotal();
      } else {
        alert(`Erreur: ${result.error}`);
      }
    } catch (error) {
      console.error('Erreur lors de l\'ajout de l\'entrée:', error);
      alert('Erreur lors de l\'ajout de l\'entrée');
    } finally {
      setLoading(false);
    }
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
                    <DollarSign className="w-6 h-6 sm:w-8 sm:h-8" />
                  </div>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-center">Nouvelle Entrée</h2>
                <p className="text-indigo-100 text-center mt-2 text-sm sm:text-base">Ajoutez vos revenus facilement</p>
              </div>

              <div className="p-6 sm:p-8 space-y-5 sm:space-y-6">
                <div className="space-y-2">
                  <label htmlFor="montant" className="block text-sm font-semibold text-gray-700">
                    Montant de l'entrée
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                      <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      id="montant"
                      name="montant"
                      value={formData.montant}
                      onChange={handleChange}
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
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      disabled={loading}
                      className="w-full pl-10 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all text-base sm:text-lg disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="remarque" className="block text-sm font-semibold text-gray-700">
                    Remarque (optionnelle)
                  </label>
                  <div className="relative">
                    <div className="absolute top-3 left-0 pl-3 sm:pl-4 flex items-start pointer-events-none">
                      <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                    </div>
                    <textarea
                      id="remarque"
                      name="remarque"
                      value={formData.remarque}
                      onChange={handleChange}
                      placeholder="Ex: Paiement de Jean Dupont, Virement client X..."
                      rows="3"
                      disabled={loading}
                      className="w-full pl-10 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all text-base sm:text-lg disabled:opacity-50 resize-none"
                    />
                  </div>
                </div>

                <button 
                  onClick={handleSubmit}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2.5 sm:py-3 px-6 rounded-xl font-semibold text-base sm:text-lg shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all duration-200 mt-6 sm:mt-8 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Enregistrement...' : 'Ajouter l\'entrée'}
                </button>
              </div>
            </div>

            <div className="text-center mt-4 sm:mt-6 text-white text-xs sm:text-sm opacity-75">
              💰 Gérez vos finances intelligemment
            </div>
          </div>

          <div className="w-full space-y-6">
            
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-6 sm:p-8 text-white">
                <div className="flex items-center justify-center mb-3">
                  <div className="bg-white bg-opacity-20 p-2 sm:p-3 rounded-full">
                    <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8" />
                  </div>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-center">Total des Revenus</h2>
                <p className="text-green-100 text-center mt-2 text-sm sm:text-base">Cumul de toutes vos entrées</p>
              </div>
              
              <div className="p-6 sm:p-8 text-center">
                <div className="text-5xl sm:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600">
                  {formatNumber(totalEntrees)} DA
                </div>
                <p className="text-gray-500 mt-3 text-sm sm:text-base">
                  {entrees.length} entrée{entrees.length > 1 ? 's' : ''} enregistrée{entrees.length > 1 ? 's' : ''}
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
                <div className="p-4 sm:p-6 max-h-96 overflow-y-auto">
                  {entrees.length === 0 ? (
                    <p className="text-center text-gray-400 py-8">Aucune entrée enregistrée</p>
                  ) : (
                    <div className="space-y-3">
                      {entrees.slice().reverse().map((entree, index) => (
                        <div 
                          key={index} 
                          className="p-3 sm:p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-100"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <div className="font-semibold text-gray-800 text-sm sm:text-base">
                                {new Date(entree.date).toLocaleDateString('fr-FR', {
                                  day: '2-digit',
                                  month: 'long',
                                  year: 'numeric'
                                })}
                              </div>
                            </div>
                            <div className="text-lg sm:text-xl font-bold text-green-600">
                              +{formatNumber(entree.montant)} DA
                            </div>
                          </div>
                          {entree.remarque && (
                            <div className="mt-2 text-xs sm:text-sm text-gray-600 bg-white bg-opacity-50 p-2 rounded-lg flex items-start gap-2">
                              <MessageSquare className="w-3 h-3 sm:w-4 sm:h-4 text-purple-500 flex-shrink-0 mt-0.5" />
                              <span className="italic">{entree.remarque}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}

export default Entrées;