pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                echo 'Code successfully pulled from GitHub!'
            }
        }
        stage('Verify Files') {
            steps {
                sh 'ls -la'
            }
        }
    }
}