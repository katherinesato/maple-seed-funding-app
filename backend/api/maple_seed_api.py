"""MapleSeedApi: the web API of the Maple Seed Funding Guide.

The Controller pattern (GRASP): it is the first object to receive a request
from outside the system and passes it on to a service, without taking any
business decision itself. The two services it uses, MatchingService and
CatalogueService, are received in the constructor (dependency injection), so
the tests can build them with an in-memory repository. The Questionnaire,
which has no dependencies, can be received too.

Start the server from the backend folder with:
    uvicorn --factory api.maple_seed_api:MapleSeedApi.from_environment
"""

from __future__ import annotations

import os
from pathlib import Path

from typing import Annotated

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from api.match_request import MatchRequest
from api.match_response import MatchResponse
from api.program_detail import ProgramDetail
from api.program_list_response import ProgramListResponse
from api.program_query import ProgramQuery
from api.questionnaire_response import QuestionnaireResponse
from domain.questionnaire import Questionnaire
from domain.vocabulary import Language
from repositories.json_program_repository import JsonProgramRepository
from services.catalogue_service import CatalogueService
from services.matching_service import MatchingService

# The catalogue inside the repository, used when PROGRAMS_JSON is not set.
_DEFAULT_PROGRAMS_JSON = (
    Path(__file__).resolve().parents[2] / "data" / "processed" / "programs.json"
)


class MapleSeedApi:
    """The routes of the API, built around the two services.

    Attributes:
        app (FastAPI): The web application that uvicorn and the TestClient run.
    """

    def __init__(
        self,
        matching: MatchingService,
        catalogue: CatalogueService,
        allowed_origins: list[str] | None = None,
        questionnaire: Questionnaire | None = None,
    ) -> None:
        """Build the application and declare its routes.

        Args:
            matching (MatchingService): The service that answers Find My
                Support.
            catalogue (CatalogueService): The service of the search and the
                program pages.
            allowed_origins (list[str] | None): The web addresses of the screens
                that may call the API from a browser (CORS), for example
                ["http://localhost:5173"]. None or an empty list allows none.
            questionnaire (Questionnaire | None): The questions of Find My
                Support; the product's Questionnaire when None.
        """
        self._matching = matching
        self._catalogue = catalogue
        self._questionnaire = questionnaire or Questionnaire()
        self._app = FastAPI(
            title="Maple Seed Funding Guide API",
            version="0.1.0",
            description="Find the support programs that fit a Canadian business.",
        )
        if allowed_origins:
            self._app.add_middleware(
                CORSMiddleware,
                allow_origins=list(allowed_origins),
                allow_methods=["GET", "POST"],
                allow_headers=["Content-Type"],
            )
        self._app.add_api_route(
            "/questions",
            self.questions,
            methods=["GET"],
            response_model=QuestionnaireResponse,
            summary="List the questions of Find My Support",
        )
        self._app.add_api_route(
            "/match",
            self.match,
            methods=["POST"],
            response_model=MatchResponse,
            summary="Find the programs that fit a business",
        )
        self._app.add_api_route(
            "/programs",
            self.list_programs,
            methods=["GET"],
            response_model=ProgramListResponse,
            summary="Search the programs, one page at a time",
        )
        self._app.add_api_route(
            "/programs/{slug}",
            self.get_program,
            methods=["GET"],
            response_model=ProgramDetail,
            summary="Show one program",
            responses={404: {"description": "Program not found"}},
        )
        self._app.add_api_route(
            "/health",
            self.health,
            methods=["GET"],
            summary="Check that the API is running",
        )

    @property
    def app(self) -> FastAPI:
        """The web application with the routes of this API.

        Returns:
            FastAPI: For example the object given to TestClient(api.app).
        """
        return self._app

    def questions(self, language: Language = Language.EN) -> QuestionnaireResponse:
        """Answer GET /questions: the five questions, with their options.

        Args:
            language (Language): The language of the answer, from ?language=.
                An unknown language is answered with 422.

        Returns:
            QuestionnaireResponse: For example "Where is your business
            based?" first, with Ontario, Quebec, British Columbia, Alberta and
            "Another province or territory".
        """
        return QuestionnaireResponse.from_questionnaire(self._questionnaire, language)

    def match(self, request: MatchRequest) -> MatchResponse:
        """Answer POST /match: one result per Active program, in order.

        FastAPI checks the JSON against MatchRequest before calling this
        method, and answers 422 when it does not fit.

        Args:
            request (MatchRequest): The five answers and the language.

        Returns:
            MatchResponse: For example eight results for the Ontario
            manufacturer, Match first, with the texts in request.language.
        """
        results = self._matching.find_support(request.to_profile())
        return MatchResponse.from_results(results, request.language)

    def list_programs(self, query: Annotated[ProgramQuery, Query()]) -> ProgramListResponse:
        """Answer GET /programs: one page of the programs that pass the filters.

        Args:
            query (ProgramQuery): The filters and the page, read from the
                address, for example ?province=ON&limit=20&offset=20.

        Returns:
            ProgramListResponse: For example total=1615 and the first 20
            programs by title when no filter is given.
        """
        programs = self._catalogue.search(query.to_filters(), query.language)
        page = programs[query.offset : query.offset + query.limit]
        return ProgramListResponse.from_page(page, len(programs), query.language)

    def get_program(self, slug: str, language: Language = Language.EN) -> ProgramDetail:
        """Answer GET /programs/{slug}: the page of one program.

        Args:
            slug (str): The program's name in the address, for example
                "nrc-irap-financial-assistance".
            language (Language): The language of the answer, from ?language=.

        Returns:
            ProgramDetail: For example IRAP with its five rules.

        Raises:
            HTTPException: 404 when no visible program has this slug.
        """
        program = self._catalogue.find_by_slug(slug)
        if program is None:
            raise HTTPException(status_code=404, detail="Program not found")
        return ProgramDetail.from_program(program, language)

    def health(self) -> dict[str, str]:
        """Answer GET /health, so the hosting and the monitor know the API is up.

        Returns:
            dict[str, str]: Always {"status": "ok"}.
        """
        return {"status": "ok"}

    @classmethod
    def from_environment(cls) -> FastAPI:
        """Build the application from the environment variables.

        PROGRAMS_JSON is the path of the catalogue (the repository's
        data/processed/programs.json when it is not set). ALLOWED_ORIGINS is
        a comma-separated list of screen addresses for CORS (none when it is
        not set). The catalogue is read once, here: if it has an error, the
        server does not start (fail fast).

        Returns:
            FastAPI: The application, ready for uvicorn --factory.

        Raises:
            OSError: If the catalogue file cannot be read.
            ValueError: If a record of the catalogue breaks a rule of the
                domain.
        """
        path = Path(os.environ.get("PROGRAMS_JSON") or _DEFAULT_PROGRAMS_JSON)
        origins = [
            origin.strip()
            for origin in os.environ.get("ALLOWED_ORIGINS", "").split(",")
            if origin.strip()
        ]
        # One repository, read once, shared by both services.
        repository = JsonProgramRepository(path)
        return cls(MatchingService(repository), CatalogueService(repository), origins).app
