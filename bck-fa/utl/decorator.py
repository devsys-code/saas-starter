from typing import Annotated, TypeAlias

from fastapi import Depends, Query
from sqlalchemy.orm import Session

from cnf.db import get_db

DbSession: TypeAlias = Annotated[Session, Depends(get_db)]
ActiveQuery: TypeAlias = Annotated[bool, Query()]
