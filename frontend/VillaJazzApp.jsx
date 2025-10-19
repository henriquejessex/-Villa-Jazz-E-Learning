import React, { useState, useEffect } from 'react';
import { LogIn, LogOut, BookOpen, PlusSquare, Zap } from 'lucide-react';

// URL base da sua API Node.js/Express
const API_BASE_URL = 'http://localhost:8080/api';

// ----------------------------------------------------------------------
// Componente: CourseCreator (Criação de Curso)
// ----------------------------------------------------------------------

const CourseCreator = ({ token, userRole }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [level, setLevel] = useState('iniciante');
    const [status, setStatus] = useState(null); // 'success', 'error', 'loading'
    const [feedback, setFeedback] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('loading');
        setFeedback('');

        const courseData = { title, description, nivel: level };

        try {
            const response = await fetch(`${API_BASE_URL}/cursos`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(courseData),
            });

            const data = await response.json();

            if (response.ok) {
                setStatus('success');
                setFeedback(`Curso criado! ID: ${data.course.id}`);
                // Limpa o formulário
                setTitle('');
                setDescription('');
                setLevel('iniciante');
            } else {
                setStatus('error');
                setFeedback(`Erro: ${data.message || 'Falha ao criar curso.'}`);
            }
        } catch (error) {
            setStatus('error');
            setFeedback('Erro de conexão com o servidor.');
            console.error('API Error:', error);
        }
    };

    if (userRole !== 'professor' && userRole !== 'admin') {
        return <div className="p-4 bg-red-100 text-red-700 rounded-lg">Acesso negado. Apenas professores podem criar cursos.</div>;
    }

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-lg mx-auto">
            <h2 className="text-2xl font-bold mb-4 text-indigo-700 flex items-center">
                <PlusSquare className="w-6 h-6 mr-2" />
                Criar Novo Curso
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <input
                    type="text"
                    placeholder="Título do Curso (Ex: Violão para Iniciantes)"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                />
                <textarea
                    placeholder="Descrição detalhada do curso..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    rows="3"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                />
                <div className="flex items-center space-x-4">
                    <label className="text-gray-700 font-medium">Nível:</label>
                    <select
                        value={level}
                        onChange={(e) => setLevel(e.target.value)}
                        className="p-3 border border-gray-300 rounded-lg bg-white focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        <option value="iniciante">Iniciante</option>
                        <option value="intermediario">Intermediário</option>
                        <option value="avancado">Avançado</option>
                    </select>
                </div>
                <button
                    type="submit"
                    disabled={status === 'loading'}
                    className={`w-full p-3 rounded-lg text-white font-semibold transition duration-200 ${
                        status === 'loading'
                            ? 'bg-indigo-400 cursor-not-allowed'
                            : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                >
                    {status === 'loading' ? 'Criando...' : 'Criar Curso'}
                </button>
            </form>
            {feedback && (
                <div
                    className={`mt-4 p-3 rounded-lg ${
                        status === 'success'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                    }`}
                >
                    {feedback}
                </div>
            )}
        </div>
    );
};


// ----------------------------------------------------------------------
// Componente: LoginForm
// ----------------------------------------------------------------------

const LoginForm = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, senha }),
            });

            const data = await response.json();

            if (response.ok) {
                // Sucesso no login
                onLogin(data);
            } else {
                // Falha no login (ex: senha errada)
                setError(data.message || 'Email ou senha incorretos.');
            }
        } catch (err) {
            // Erro de conexão
            setError('Falha ao conectar ao servidor da API. Verifique se o Node.js está rodando na porta 8080.');
            console.error("Fetch Error:", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-sm border-t-4 border-indigo-600">
                <h1 className="text-3xl font-extrabold text-gray-900 mb-2 text-center">VILLA JAZZ E-LEARN</h1>
                <p className="text-center text-gray-500 mb-6">Acesse o Painel do Professor</p>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <input
                            type="email"
                            placeholder="Email (ex: aluno@villajazz.com)"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                    <div>
                        <input
                            type="password"
                            placeholder="Senha (ex: senha123)"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                            required
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                    {error && (
                        <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">
                            {error}
                        </p>
                    )}
                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full p-3 rounded-lg text-white font-semibold flex items-center justify-center transition duration-200 ${
                            loading ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-md'
                        }`}
                    >
                        {loading ? 'Aguarde...' : (
                            <>
                                <LogIn className="w-5 h-5 mr-2" />
                                Entrar
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

// ----------------------------------------------------------------------
// Componente Principal: App
// ----------------------------------------------------------------------

const App = () => {
    const [user, setUser] = useState(null); // { id, email, papel }
    const [token, setToken] = useState(null);
    const [view, setView] = useState('creator'); // 'creator', 'lister', etc.

    // Tenta carregar token e usuário do localStorage ao iniciar
    useEffect(() => {
        const storedToken = localStorage.getItem('villa_jazz_token');
        const storedUser = localStorage.getItem('villa_jazz_user');

        if (storedToken && storedUser) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const handleLogin = ({ token, user }) => {
        setToken(token);
        setUser(user);
        // Armazena no localStorage para persistência
        localStorage.setItem('villa_jazz_token', token);
        localStorage.setItem('villa_jazz_user', JSON.stringify(user));
    };

    const handleLogout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('villa_jazz_token');
        localStorage.removeItem('villa_jazz_user');
    };

    if (!user || !token) {
        return <LoginForm onLogin={handleLogin} />;
    }

    return (
        <div className="min-h-screen bg-gray-50 font-inter">
            {/* Header / Nav */}
            <header className="bg-white shadow-md">
                <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
                    <h1 className="text-xl font-extrabold text-indigo-800 flex items-center">
                        <Zap className="w-6 h-6 mr-2 text-yellow-500" />
                        VILLA JAZZ - Painel {user.papel}
                    </h1>
                    <div className="flex items-center space-x-4">
                        <span className="text-gray-600 hidden sm:inline">Olá, {user.email}</span>
                        <button
                            onClick={handleLogout}
                            className="flex items-center text-white bg-red-500 hover:bg-red-600 p-2 rounded-lg font-medium transition duration-150"
                        >
                            <LogOut className="w-5 h-5 mr-1" />
                            Sair
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                <nav className="mb-8 p-3 bg-white rounded-xl shadow-lg flex space-x-4">
                    <button 
                        onClick={() => setView('creator')} 
                        className={`px-4 py-2 rounded-lg font-semibold transition duration-150 ${
                            view === 'creator' ? 'bg-indigo-500 text-white' : 'text-gray-600 hover:bg-indigo-50'
                        }`}
                    >
                        <BookOpen className="w-5 h-5 inline mr-2" />
                        Criar Conteúdo
                    </button>
                    {/* Futuras visualizações iriam aqui */}
                </nav>

                <div className="py-6">
                    {view === 'creator' && (
                         <CourseCreator token={token} userRole={user.papel} />
                    )}
                    {/* Mais componentes de gestão iriam aqui */}
                </div>
            </main>
        </div>
    );
};

export default App;
