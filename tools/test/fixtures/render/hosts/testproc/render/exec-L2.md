   ( testcli -p{{CHILD_ARGS}} @{{TASK_FILE}} > {{LOG_FILE}} 2>&1; echo $? > {{EXIT_FILE}} ) &
