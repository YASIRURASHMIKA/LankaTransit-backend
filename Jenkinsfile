pipeline {
    agent {
        label 'rootless-docker'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Validate Compose') {
            steps {
                sh '''
                    cp /home/user/LankaTransit-backend/Backend/.env Backend/.env
                    docker compose config --quiet
                '''
            }
        }

        stage('Start Application') {
            steps {
                sh '''
                    docker compose up -d
                '''
            }
        }

        stage('Check Containers') {
            steps {
                sh '''
                    docker compose ps
                '''
            }
        }

        stage('Test Backend') {
            steps {
                sh '''
                    curl -f http://localhost:3000/
                '''
            }
        }

        stage('Test Frontend') {
            steps {
                sh '''
                    curl -f http://localhost:8081/
                '''
            }
        }
    }

    post {
        success {
            echo 'CI pipeline completed successfully!'
        }

        failure {
            echo 'CI pipeline failed!'
        }
    }
}
