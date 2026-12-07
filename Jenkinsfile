
pipeline {
    agent {
        label 'stage'
    }

    stages {
        stage('Verify Deployment Agent') {
            steps {
                sh '''
                    echo "Running on deployment agent"
                    whoami
                    hostname
                    docker --version
                    docker compose version
                '''
            }
        }
    }
}
