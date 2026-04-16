const express = require('express');
const cors = require('cors');
const AWS = require('aws-sdk');
const bcrypt = require('bcrypt');

const app = express();
app.use(cors());
app.use(express.json());

// A AWS automaticamente vai caçar suas credenciais rodando `aws configure` (geralmente em C:\Users\SEU_USER\.aws\credentials)
AWS.config.update({ region: 'us-east-1' });
const docClient = new AWS.DynamoDB.DocumentClient();

const TABLE_NAME = 'Users';

// Endpoint de Registro
app.post('/api/register', async (req, res) => {
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
        return res.status(400).json({ message: 'Todos os campos são obrigatórios' });
    }

    try {
        // Verificar se usuário já existe
        const getParams = {
            TableName: TABLE_NAME,
            Key: { username }
        };
        const existingUser = await docClient.get(getParams).promise();
        
        if (existingUser.Item) {
            return res.status(400).json({ message: 'Usuário já existe. Tente logar!' });
        }

        // Criptografar a senha com Bcrypt
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Salvar novo usuário no banco de dados AWS
        const putParams = {
            TableName: TABLE_NAME,
            Item: {
                username: username,
                email: email,
                password: hashedPassword,
                createdAt: new Date().toISOString()
            }
        };
        await docClient.put(putParams).promise();

        res.status(201).json({ message: 'Usuário registrado com sucesso!' });
    } catch (error) {
        console.error("Register Error:", error);
        res.status(500).json({ message: 'Erro interno ao registrar usuário na AWS. Suas credenciais estão configuradas?', error: error.message });
    }
});

// Endpoint de Login
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: 'Username e Password são obrigatórios' });
    }

    try {
        // Obter usuário da AWS
        const getParams = {
            TableName: TABLE_NAME,
            Key: { username }
        };
        const data = await docClient.get(getParams).promise();
        
        if (!data.Item) {
            return res.status(401).json({ message: 'Usuário não encontrado' });
        }

        const user = data.Item;

        // Comparar senha passada com o hash na nuvem
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'A senha informada está incorreta' });
        }

        res.status(200).json({ message: 'Login realizado com sucesso!', user: { username: user.username, email: user.email } });
    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ message: 'Erro interno ao fazer login.', error: error.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`\n🚀 Servidor Conectado à AWS através da Porta ${PORT}`);
    console.log(`📡 Endpoints disponíveis: \n - POST /api/register\n - POST /api/login\n`);
});
