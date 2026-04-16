const AWS = require('aws-sdk');

AWS.config.update({ region: 'us-east-1' });

const dynamodb = new AWS.DynamoDB();

const params = {
    TableName: 'Users',
    KeySchema: [
        { AttributeName: 'username', KeyType: 'HASH' }  // Partition key
    ],
    AttributeDefinitions: [
        { AttributeName: 'username', AttributeType: 'S' }
    ],
    ProvisionedThroughput: {
        ReadCapacityUnits: 5,
        WriteCapacityUnits: 5
    }
};

console.log("Iniciando a criação da Tabela 'Users' na AWS...");
dynamodb.createTable(params, (err, data) => {
    if (err) {
        if (err.code === 'ResourceInUseException') {
            console.log("✅ A tabela 'Users' já está provisionada na AWS DynamoDB.");
        } else {
            console.error("❌ Erro ao criar a tabela. Suas credenciais AWS estão configuradas corretamente via AWS CLI?", err);
        }
    } else {
        console.log("✅ Tabela 'Users' criada com sucesso!");
        console.log("Aguarde alguns segundos pois o provisionamento pode demorar na nuvem. Status:", data.TableDescription.TableStatus);
    }
});
