<!-- Pi L1 역할 명령 한 줄 (D23) -->
   pi -p --no-session{{CHILD_ARGS}} @"{{TASK_FILE}}" > "{{LOG_FILE}}" 2>&1; echo $? > "{{EXIT_FILE}}"
