

pipeline {
    agent {
        label 'stage'
    }

    options {
        timestamps()
    }

    stages {

        stage('Verify Deployment Agent') {
            steps {
                sh '''
                    echo "Checking deployment agent..."
                    whoami
                    hostname
                    docker --version
                    docker compose version
                '''
            }
        }

        stage('Deploy Application') {
            steps {
                sh '''
                    set -eu

                    APP_DIR="/home/ubuntu/employee-management-project"

                    echo "Checking application directory..."

                    if [ ! -d "$APP_DIR/.git" ]; then
                        echo "Git repository not found!"
                        exit 1
                    fi

                    if [ ! -f "$APP_DIR/.env" ]; then
                        echo ".env file is missing!"
                        exit 1
                    fi

                    cd "$APP_DIR"

                    echo "Pulling latest code from GitHub..."
                    git pull --ff-only origin main

                    echo "Building and deploying containers..."
                    docker compose up -d --build

                    echo "Deployment commands completed."
                '''
            }
        }

        stage('Verify Deployment') {
            steps {
                sh '''
                    set -eu

                    APP_DIR="/home/ubuntu/employee-management-project"

                    cd "$APP_DIR"

                    echo "Checking container status..."
                    docker compose ps

                    echo "Testing application API..."
                    curl --fail --silent --show-error \
                        http://localhost:8083/api/employees

                    echo ""
                    echo "Application deployment verified!"
                '''
            }
        }
    }


    post {
       success {
            echo 'Employee Management deployment successful!'
         }

       failure {
            echo 'Employee Management deployment failed!'
         }

       always {
            echo 'Jenkins pipeline execution completed.'
         }
    }
}
