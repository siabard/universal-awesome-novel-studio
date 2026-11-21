<!-- Pi L2 parallel 그룹의 역할 명령 한 줄 (D23). 변수: CHILD_ARGS, TASK_FILE, LOG_FILE, EXIT_FILE -->
   ( pi -p --no-session{{CHILD_ARGS}} @"{{TASK_FILE}}" > "{{LOG_FILE}}" 2>&1; echo $? > "{{EXIT_FILE}}" ) &
