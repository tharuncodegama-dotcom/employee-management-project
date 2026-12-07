
pipeline {
    agent none

    options {
        timestamps()
    }

    environment {
        APP_DIR = '/home/ubuntu/employee-management-project'
        REPO_URL = 'https://github.com/tharuncodegama-dotcom/employee-management-project.git'
    }

    stages {

        stage('Deploy to Staging') {
            agent {
                label 'stage'
            }

            steps {
                script {
                    env.DEPLOY_COMMIT = checkout(scm).GIT_COMMIT
                    echo "Deploying commit: ${env.DEPLOY_COMMIT}"
                }

                sh '''
                    set -eu

                    cd "$APP_DIR"

                    if [ ! -f .env ]; then
                        echo "Staging .env file is missing!"
                        exit 1
                    fi

                    git fetch origin
                    git checkout --force "$DEPLOY_COMMIT"

                    docker compose up -d --build
                '''
            }
        }

        stage('Verify Staging') {
            agent {
                label 'stage'
            }

            steps {
                sh '''
                    set -eu

                    cd "$APP_DIR"

                    docker compose ps

                    curl --fail --silent --show-error \
                        http://localhost:8083/api/employees

                    echo "Staging verification successful!"
                '''
            }
        }

        stage('Manual Production Approval') {
            agent none

            steps {
                timeout(time: 30, unit: 'MINUTES') {
                    input(
                        message: "Please test staging manually. Approve deployment of commit ${env.DEPLOY_COMMIT} to production?",
                        ok: 'Approve Production'
                    )
                }
            }
        }

        stage('Deploy to Production') {
            agent {
                label 'prod'
            }

            steps {
                sh '''
                    set -eu

                    cd "$APP_DIR"

                    if [ ! -d .git ]; then
                        echo "Production Git repository is missing!"
                        exit 1
                    fi

                    if [ ! -f .env ]; then
                        echo "Production .env file is missing!"
                        exit 1
                    fi

                    git fetch origin
                    git checkout --force "$DEPLOY_COMMIT"

                    docker compose up -d --build
                '''
            }
        }

        stage('Verify Production') {
            agent {
                label 'prod'
            }

            steps {
                sh '''
                    set -eu

                    cd "$APP_DIR"

                    docker compose ps

                    curl --fail --silent --show-error \
                        http://localhost:8083/api/employees

                    echo "Production verification successful!"
                '''
            }
        }
    }

    post {
        success {
            echo 'Staging and production deployment completed successfully!'
        }

        failure {
            echo 'Deployment pipeline failed!'
        }

        aborted {
            echo 'Pipeline aborted. Check whether production approval was given.'
        }

        always {
            echo 'Jenkins pipeline execution completed.'
        }
    }
}
