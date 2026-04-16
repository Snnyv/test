document.addEventListener('DOMContentLoaded', () => {
    // Endereço da nova API Backend
    const API_URL = 'http://localhost:3000/api';

    // --- Form Toggling Logic ---
    const loginContainer = document.getElementById('loginContainer');
    const registerContainer = document.getElementById('registerContainer');
    const showRegister = document.getElementById('showRegister');
    const showLogin = document.getElementById('showLogin');

    showRegister.addEventListener('click', () => {
        loginContainer.classList.remove('active');
        setTimeout(() => registerContainer.classList.add('active'), 50);
    });

    showLogin.addEventListener('click', () => {
        registerContainer.classList.remove('active');
        setTimeout(() => loginContainer.classList.add('active'), 50);
    });

    // --- Login Logic (Conectado à AWS AWS via Backend) ---
    const loginForm = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const loginErrorMessage = document.getElementById('loginErrorMessage');
    const loginSuccessMessage = document.getElementById('loginSuccessMessage');
    const loginButton = loginForm.querySelector('.auth-button');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        loginErrorMessage.style.display = 'none';
        loginSuccessMessage.style.display = 'none';
        loginButton.disabled = true;
        loginButton.textContent = 'Analisando nuvem...';
        
        const username = usernameInput.value.trim();
        const password = passwordInput.value;

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (response.ok) {
                loginSuccessMessage.textContent = data.message;
                loginSuccessMessage.style.display = 'block';
                
                loginForm.style.transition = 'opacity 0.5s ease';
                setTimeout(() => {
                    loginForm.style.opacity = '0';
                    setTimeout(() => {
                        alert(`Bem-vindo, ${data.user.username}! AWS Dynamo Recebeu a Comunicação!`);
                        loginForm.style.opacity = '1';
                        loginButton.disabled = false;
                        loginButton.textContent = 'Sign In';
                        usernameInput.value = '';
                        passwordInput.value = '';
                        loginSuccessMessage.style.display = 'none';
                    }, 500);
                }, 1500);
            } else {
                throw new Error(data.message || 'Erro no login');
            }
        } catch (error) {
            loginErrorMessage.textContent = error.message;
            loginErrorMessage.style.display = 'block';
            loginContainer.classList.add('shake');
            setTimeout(() => loginContainer.classList.remove('shake'), 600);
            passwordInput.value = '';
            passwordInput.focus();
            loginButton.disabled = false;
            loginButton.textContent = 'Sign In';
        }
    });

    // --- Registration Logic (Conectado à AWS via Backend) ---
    const registerForm = document.getElementById('registerForm');
    const regUsernameInput = document.getElementById('regUsername');
    const regEmailInput = document.getElementById('regEmail');
    const regPasswordInput = document.getElementById('regPassword');
    const regErrorMessage = document.getElementById('registerErrorMessage');
    const regSuccessMessage = document.getElementById('registerSuccessMessage');
    const regButton = registerForm.querySelector('.auth-button');

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        regErrorMessage.style.display = 'none';
        regSuccessMessage.style.display = 'none';
        
        const username = regUsernameInput.value.trim();
        const email = regEmailInput.value.trim();
        const password = regPasswordInput.value;

        if (password.length < 6) {
            regErrorMessage.style.display = 'block';
            regErrorMessage.textContent = 'Password must be at least 6 characters.';
            registerContainer.classList.add('shake');
            setTimeout(() => registerContainer.classList.remove('shake'), 600);
            return;
        }

        regButton.disabled = true;
        regButton.textContent = 'Provisionando Usuário...';

        try {
            const response = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password })
            });

            const data = await response.json();

            if (response.ok) {
                regSuccessMessage.textContent = 'Registrado na AWS com Sucesso! Trocando tela...';
                regSuccessMessage.style.display = 'block';
                
                setTimeout(() => {
                    regButton.disabled = false;
                    regButton.textContent = 'Create Account';
                    regUsernameInput.value = '';
                    regEmailInput.value = '';
                    regPasswordInput.value = '';
                    regSuccessMessage.style.display = 'none';
                    
                    usernameInput.value = username;
                    showLogin.click();
                }, 2000);
            } else {
                throw new Error(data.message || 'Falha no Registro Nuvem AWS');
            }
        } catch (error) {
            regErrorMessage.style.display = 'block';
            regErrorMessage.textContent = `Acesso falhou. Servidor Inativo: ${error.message}`;
            registerContainer.classList.add('shake');
            setTimeout(() => registerContainer.classList.remove('shake'), 600);
            regButton.disabled = false;
            regButton.textContent = 'Create Account';
        }
    });

    [usernameInput, passwordInput].forEach(input => {
        input.addEventListener('input', () => { loginErrorMessage.style.display = 'none'; });
    });

    [regUsernameInput, regEmailInput, regPasswordInput].forEach(input => {
        input.addEventListener('input', () => { regErrorMessage.style.display = 'none'; });
    });
});
